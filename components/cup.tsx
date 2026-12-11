"use client";

import { useEffect, useRef, useState } from "react";
import type { Body, Method, Result } from "@/lib/tasting";

type Reveal = { method: Method; body: Body | "dividida"; animate: boolean };
const rippleMs = { ligero: 800, dividida: 1250, "con-cuerpo": 1800 } as const;
const rippleWidth = { ligero: 0.018, dividida: 0.043, "con-cuerpo": 0.072 };

export function Cup({ result, animate = false }: { result?: Result; animate?: boolean }) {
  const surface = useRef<HTMLDivElement>(null);
  const settings = useRef<Reveal | null>(null);
  const redraw = useRef<(() => void) | null>(null);
  const [ready, setReady] = useState(false);
  const method = result?.coffee.method;
  const body = result?.body;
  const hasResult = Boolean(result);

  useEffect(() => {
    settings.current = method && body ? { method, body, animate } : null;
    redraw.current?.();
  }, [method, body, animate]);

  useEffect(() => {
    if (!hasResult) {
      setReady(false);
      return;
    }
    const element = surface.current;
    if (!element) return;
    let cancelled = false;
    let dispose: (() => void) | undefined;

    void import("three").then((THREE) => {
      if (cancelled) return;
      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
      renderer.setClearColor(0x000000, 0);
      renderer.domElement.setAttribute("aria-hidden", "true");
      element.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 40);
      camera.position.set(3.25, 3.5, 5.3);
      camera.lookAt(0, 0.66, 0);
      scene.add(new THREE.HemisphereLight(0xfff5de, 0x6c4333, 2.3));
      const light = new THREE.DirectionalLight(0xffecd2, 2.2);
      light.position.set(-3, 5, 3);
      scene.add(light);

      const ceramic = new THREE.MeshToonMaterial({ color: 0xebc69b });
      const dish = new THREE.MeshToonMaterial({ color: 0xbe825a });
      const profile = [
        [0.01, 0.055], [0.67, 0.055], [0.74, 0.081], [0.81, 0.13], [0.89, 0.23],
        [0.97, 0.40], [1.045, 0.62], [1.10, 0.89], [1.137, 1.14], [1.135, 1.20],
        [1.116, 1.228], [1.072, 1.238], [1.032, 1.215], [1.022, 1.153], [0.976, 0.91],
        [0.928, 0.67], [0.84, 0.43], [0.74, 0.29], [0.60, 0.22], [0.01, 0.22],
      ].map(([x, y]) => new THREE.Vector2(x, y));
      const cup = new THREE.Group();
      scene.add(cup);
      cup.add(new THREE.Mesh(new THREE.LatheGeometry(profile, 72), ceramic));
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.385, 0.125, 14, 56), ceramic);
      handle.position.set(1.19, 0.66, 0);
      handle.scale.set(0.91, 0.98, 1);
      cup.add(handle);

      const saucer = new THREE.Mesh(new THREE.LatheGeometry([
        [0.01, -0.11], [1.18, -0.11], [1.37, -0.08], [1.63, 0.012], [1.69, 0.065],
        [1.65, 0.106], [1.39, 0.067], [1.1, 0.026], [0.01, 0.016],
      ].map(([x, y]) => new THREE.Vector2(x, y)), 72), dish);
      cup.add(saucer);

      const shadow = new THREE.Mesh(new THREE.CircleGeometry(1.8, 64),
        new THREE.MeshBasicMaterial({ color: 0x2e1811, transparent: true, opacity: 0.30 }));
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.set(0.11, -0.116, 0.11);
      scene.add(shadow);

      const surfaceY = 1.105;
      const liquid = new THREE.Mesh(new THREE.CircleGeometry(1.02, 72),
        new THREE.MeshPhongMaterial({ color: 0x765342, shininess: 38, specular: 0x50402b }));
      liquid.rotation.x = -Math.PI / 2;
      liquid.position.y = surfaceY;
      cup.add(liquid);

      const shine = new THREE.Mesh(new THREE.CircleGeometry(0.32, 32),
        new THREE.MeshBasicMaterial({ color: 0xffdda1, opacity: 0, transparent: true, depthWrite: false }));
      shine.rotation.x = -Math.PI / 2;
      shine.position.set(-0.25, surfaceY + .008, 0.36);
      shine.scale.set(1, .17, 1);
      cup.add(shine);

      const spiralPoints = Array.from({ length: 75 }, (_, i) => {
        const t = i / 74;
        const radius = 0.09 + 0.79 * t;
        return new THREE.Vector3(radius * Math.cos(t * Math.PI * 4.7), surfaceY + .013, radius * Math.sin(t * Math.PI * 4.7));
      });
      const spiral = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spiralPoints), 92, .019, 8, false),
        new THREE.MeshBasicMaterial({ color: 0xd9a864, opacity: 0, transparent: true, depthWrite: false }));
      cup.add(spiral);

      const rings = Array.from({ length: 3 }, (_, index) => {
        const ring = new THREE.Mesh(new THREE.RingGeometry(0.96, 1, 64),
          new THREE.MeshBasicMaterial({ color: 0xffdfaa, transparent: true, opacity: 0, depthWrite: false }));
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = surfaceY + 0.019 + index * 0.001;
        ring.visible = false;
        cup.add(ring);
        return ring;
      });

      const colors = { neutral: new THREE.Color("#765342"), filtrado: new THREE.Color("#c7833d"), espresso: new THREE.Color("#4c2519") };
      const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
      let animation = 0;
      let started = 0;
      let previous: Reveal | null = null;
      let presented = false;

      function render(time: number) {
        animation = 0;
        const current = settings.current;
        if (current !== previous) {
          previous = current;
          started = time;
          if (current) {
            for (const ring of rings) {
              ring.geometry.dispose();
              ring.geometry = new THREE.RingGeometry(1 - rippleWidth[current.body], 1, 64);
            }
          }
        }
        const motion = Boolean(current?.animate && !preference.matches);
        const elapsed = motion ? time - started : Infinity;
        const mix = Math.min(1, elapsed / 510);
        liquid.material.color.lerpColors(colors.neutral, current ? colors[current.method] : colors.neutral, mix);
        shine.material.opacity = current?.method === "filtrado" ? mix * .52 : 0;
        spiral.material.opacity = current?.method === "espresso" ? mix * .95 : 0;
        const duration = current ? rippleMs[current.body] : 0;
        for (const [index, ring] of rings.entries()) {
          const phase = duration ? elapsed / duration - index * .19 : Infinity;
          ring.visible = phase >= 0 && phase < 1;
          if (ring.visible) {
            ring.scale.setScalar(0.10 + phase * .89);
            ring.material.opacity = Math.sin(Math.PI * phase) * .79 * (1 - phase * .35);
          }
        }
        renderer.render(scene, camera);
        if (!presented) {
          presented = true;
          setReady(true);
        }
        if (motion && elapsed < Math.max(510, duration * 1.39)) animation = requestAnimationFrame(render);
      }

      function frame() {
        if (!animation) animation = requestAnimationFrame(render);
      }

      function resize() {
        const width = element!.clientWidth;
        const height = element!.clientHeight;
        if (!width || !height) return;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
        frame();
      }

      const observer = new ResizeObserver(resize);
      observer.observe(element);
      preference.addEventListener("change", frame);
      redraw.current = frame;
      resize();

      dispose = () => {
        observer.disconnect();
        preference.removeEventListener("change", frame);
        redraw.current = null;
        cancelAnimationFrame(animation);
        const geometries = new Set<import("three").BufferGeometry>();
        const materials = new Set<import("three").Material>();
        scene.traverse((item) => {
          if (!(item instanceof THREE.Mesh)) return;
          geometries.add(item.geometry);
          for (const material of Array.isArray(item.material) ? item.material : [item.material]) materials.add(material);
        });
        geometries.forEach((geometry) => geometry.dispose());
        materials.forEach((material) => material.dispose());
        renderer.dispose();
        renderer.domElement.remove();
      };
    }).catch(() => { if (!cancelled) setReady(false); });

    return () => { cancelled = true; dispose?.(); };
  }, [hasResult]);

  const showCanvas = hasResult && ready;
  return (
    <figure className={"cup-stage " + (method ?? "")} data-method={method ?? "neutral"} data-body={body}
      data-renderer={showCanvas ? "three" : "illustration"}>
      <div className="stage-grid" aria-hidden="true" />
      <div ref={surface} className="three-surface" aria-hidden="true" />
      {!showCanvas && (
        <div className="cup-illustration" aria-hidden="true">
          <div className="saucer" />
          <div className="handle" />
          <div className="cup-body" />
          <div className="cup-rim"><div className="cup-liquid" /></div>
        </div>
      )}
      <figcaption><span>Taza A</span><span>{method ? "Cata revelada" : "Cata a ciegas"}</span></figcaption>
    </figure>
  );
}

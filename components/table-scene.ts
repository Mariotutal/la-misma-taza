import * as THREE from "three";
import { noteKeys, type Note } from "@/lib/tasting";
import { ballotChipScale, ballotMotion, boardNotes, bodyPositions, chipHeight, chipRadius, layoutVotes, notePositions, poses, sceneMinimumWidth, type TableStage, type TableState, type VoteChip } from "./table-layout";

const noteColors: Record<Note, string> = {
  cacao: "#e0a485", naranja: "#ff9d53", caramelo: "#e8bf78",
  flores: "#c9b9ed", nuez: "#8dcaba", miel: "#efd889", frutal: "#f5a9bd", tostado: "#cfa591",
};

function texture(size: number, paint: (ctx: CanvasRenderingContext2D, size: number) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  paint(canvas.getContext("2d")!, size);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

function grain(ctx: CanvasRenderingContext2D, size: number, base: string, strength: number) {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);
  let seed = 23;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      seed = (seed * 16807) % 2147483647;
      const value = (seed % 1024) / 1024;
      ctx.fillStyle = value < .5 ? "rgba(0,0,0," + value * strength + ")" : "rgba(255,255,255," + (value - .5) * strength + ")";
      ctx.fillRect(x, y, 1, 1);
    }
  }
}

function makeCup() {
  const model = new THREE.Group();
  const ceramic = new THREE.MeshStandardMaterial({ color: "#edeef1", roughness: .61 });
  const profile = (points: number[][]) => new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), 96);
  const dish = new THREE.Mesh(profile([
    [0, .035], [1.09, .035], [1.19, .065], [1.47, .12], [1.58, .19],
    [1.6, .225], [1.582, .254], [1.538, .259], [1.46, .226], [1.24, .171],
    [1.08, .148], [.92, .144], [.89, .134], [.85, .132], [0, .132],
  ]), ceramic);
  const vessel = new THREE.Mesh(profile([
    [0, .14], [.645, .14], [.718, .17], [.784, .234], [.85, .328], [.926, .49],
    [1.002, .691], [1.06, .9], [1.103, 1.117], [1.113, 1.19], [1.102, 1.226],
    [1.076, 1.241], [1.048, 1.227], [1.036, 1.192], [1.013, 1.08],
    [.969, .886], [.911, .693], [.837, .519], [.74, .371], [.62, .306], [0, .306],
  ]), ceramic);

  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1, 1.004, 0), new THREE.Vector3(1.29, 1.086, 0),
    new THREE.Vector3(1.52, .995, 0), new THREE.Vector3(1.59, .828, 0),
    new THREE.Vector3(1.47, .6, 0), new THREE.Vector3(1.25, .464, 0),
    new THREE.Vector3(.88, .415, 0),
  ]);
  const handle = new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 48, .086, 12, false), ceramic);
  const coffeeMap = texture(384, (ctx, size) => {
    const mid = size / 2;
    const color = ctx.createRadialGradient(mid * .82, mid * .76, 0, mid, mid, mid);
    color.addColorStop(0, "#563021");
    color.addColorStop(.62, "#391d16");
    color.addColorStop(.91, "#47251a");
    color.addColorStop(.97, "#7a482a");
    color.addColorStop(1, "#4b271b");
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, size, size);
    ctx.save();
    ctx.translate(mid * .63, mid * .58);
    ctx.rotate(-.6);
    ctx.scale(1.65, .30);
    const glare = ctx.createRadialGradient(0, 0, 0, 0, 0, mid * .55);
    glare.addColorStop(0, "rgba(255,222,180,.46)");
    glare.addColorStop(.44, "rgba(241,170,111,.15)");
    glare.addColorStop(1, "rgba(241,170,111,0)");
    ctx.fillStyle = glare;
    ctx.fillRect(-mid, -mid, size, size);
    ctx.restore();
    for (let i = 0; i < 116; i++) {
      const angle = i * 2.399;
      const radius = mid * (.73 + ((i * 31) % 23) / 87);
      ctx.fillStyle = i % 3 === 0 ? "rgba(252,208,145,.40)" : "rgba(255,176,106,.16)";
      ctx.beginPath();
      ctx.arc(mid + Math.cos(angle) * radius, mid + Math.sin(angle) * radius, .55 + i % 6 / 5, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(1.016, 96), new THREE.MeshStandardMaterial({
    map: coffeeMap, roughness: .31, emissive: "#462515", emissiveIntensity: .15,
  }));
  coffee.rotation.x = -Math.PI / 2;
  coffee.position.y = 1.095;
  for (const piece of [dish, vessel, handle]) piece.castShadow = piece.receiveShadow = true;
  coffee.receiveShadow = true;
  model.add(dish, vessel, handle, coffee);
  model.rotation.y = -.47;
  return model;
}

function chipStamp(note: Note | "back" | "empty") {
  return texture(128, (ctx) => {
    ctx.translate(64, 64);
    ctx.strokeStyle = note === "back" ? "#adc0f3" : "#362b42";
    ctx.lineWidth = 3.4;
    ctx.lineCap = "round";
    const circle = (x: number, y: number, radius: number) => {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.stroke();
    };
    const line = (...points: number[][]) => {
      ctx.beginPath();
      points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      ctx.stroke();
    };
    circle(0, 0, 51);
    if (note === "back") {
      circle(0, 0, 29);
      circle(0, 0, 8);
      line([-18, 0], [-34, 0]);
      line([18, 0], [34, 0]);
    } else if (note === "naranja") {
      circle(0, 0, 27);
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        line([0, 0], [Math.cos(a) * 26, Math.sin(a) * 26]);
      }
    } else if (note === "frutal") {
      circle(-12, -4, 12);
      circle(12, -4, 12);
      circle(0, 17, 12);
      line([0, -8], [5, -23], [17, -28]);
    } else if (note === "flores") {
      circle(0, 0, 5);
      for (let i = 0; i < 5; i++) {
        ctx.save();
        ctx.rotate(i * Math.PI * .4);
        ctx.beginPath();
        ctx.ellipse(0, -18, 7.5, 12, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    } else if (note === "cacao" || note === "nuez") {
      ctx.rotate(-.55);
      ctx.beginPath();
      ctx.ellipse(0, 0, 15, 28, 0, 0, Math.PI * 2);
      ctx.stroke();
      line([0, -24], [note === "nuez" ? 6 : -5, -8], [-4, 8], [0, 24]);
      line([-2, -2], [9, -9]);
    } else if (note === "caramelo") {
      line([-18, -18], [16, -18], [25, -8], [25, 18], [-9, 18], [-18, 8], [-18, -18]);
      line([-18, -18], [-9, -8], [25, -8]);
      line([-9, -8], [-9, 18]);
    } else if (note === "tostado") {
      line([-25, 22], [-25, -8], [-17, -21], [0, -25], [17, -21], [25, -8], [25, 22], [-25, 22]);
      line([-12, -12], [-15, -4]);
      line([0, -14], [-3, -6]);
      line([12, -12], [9, -4]);
    } else if (note === "miel") {
      const vertices = Array.from({ length: 7 }, (_, i) => [Math.cos(i * Math.PI / 3) * 26, Math.sin(i * Math.PI / 3) * 26]);
      line(...vertices);
      circle(0, 0, 9);
    } else {
      line([-13, 0], [13, 0]);
    }
  });
}

function makeChips() {
  const geometry = new THREE.LatheGeometry([
    [0, -.087], [.388, -.087], [.421, -.069], [chipRadius, -.04], [chipRadius, .04],
    [.421, .069], [.388, .087], [0, .087],
  ].map(([x, y]) => new THREE.Vector2(x, y)), 36);
  const face = new THREE.CircleGeometry(.386, 36);
  const reverse = new THREE.MeshStandardMaterial({ color: "#394d91", roughness: .72, side: THREE.DoubleSide });
  const backStamp = new THREE.MeshBasicMaterial({ map: chipStamp("back"), transparent: true, opacity: .71, depthWrite: false });
  const stamps = Object.fromEntries([...noteKeys, "empty" as const].map((note) => [
    note, new THREE.MeshBasicMaterial({ map: chipStamp(note), transparent: true, opacity: .76, depthWrite: false }),
  ])) as Record<Note | "empty", THREE.MeshBasicMaterial>;
  const glazes = Object.fromEntries([...noteKeys, "empty" as const].map((note) => [
    note, new THREE.MeshStandardMaterial({ color: note === "empty" ? "#b3bdde" : noteColors[note], roughness: .63 }),
  ])) as Record<Note | "empty", THREE.MeshStandardMaterial>;

  return function chip() {
    const group = new THREE.Group();
    const base = new THREE.Mesh(geometry, reverse);
    base.castShadow = true;
    group.add(base);
    const back = new THREE.Mesh(face, backStamp);
    back.rotation.x = -Math.PI / 2;
    back.position.y = .088;
    group.add(back);
    const front = new THREE.Mesh(face, glazes.empty);
    front.rotation.x = Math.PI / 2;
    front.position.y = -.088;
    group.add(front);
    const stamp = new THREE.Mesh(face, stamps.empty);
    stamp.rotation.x = Math.PI / 2;
    stamp.position.y = -.089;
    group.add(stamp);
    return {
      group,
      tint(note: Note | "empty") {
        front.material = glazes[note];
        stamp.material = stamps[note];
      },
    };
  };
}

export function mountTable(element: HTMLDivElement, onReady: (ready: boolean) => void) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;
  element.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 70);
  const tableMap = texture(192, (ctx, size) => grain(ctx, size, "#394a94", .17));
  tableMap.wrapS = tableMap.wrapT = THREE.RepeatWrapping;
  tableMap.repeat.set(23, 23);
  const table = new THREE.Mesh(new THREE.PlaneGeometry(50, 50), new THREE.MeshStandardMaterial({
    map: tableMap, roughness: .97,
  }));
  table.rotation.x = -Math.PI / 2;
  table.receiveShadow = true;
  scene.add(table);
  scene.add(new THREE.HemisphereLight("#9fb5ff", "#313847", 1.27));
  const key = new THREE.SpotLight("#fff0d9", 154, 34, .62, .85, 1.76);
  key.position.set(-4.5, 7.2, 3.2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.normalBias = .025;
  key.shadow.bias = -.0001;
  key.shadow.radius = 4;
  scene.add(key);
  const rim = new THREE.DirectionalLight("#b4caff", 1.14);
  rim.position.set(4, 4.5, -5);
  scene.add(rim);

  const cup = makeCup();
  scene.add(cup);
  const guides = new THREE.Group();
  scene.add(guides);
  const ink = new THREE.MeshBasicMaterial({ color: "#8395d4", transparent: true, opacity: .22, depthWrite: false });
  const arc = (radius: number, width: number, start: number, length: number) => {
    const line = new THREE.Mesh(new THREE.RingGeometry(radius, radius + width, 96, 1, start, length), ink);
    line.rotation.x = -Math.PI / 2;
    line.position.y = .006;
    guides.add(line);
  };
  arc(2.09, .012, 0, Math.PI * 2);
  arc(2.2, .012, 0, Math.PI * 2);
  arc(3.32, .012, 0, Math.PI * 2);
  for (let i = 0; i < 48; i++) arc(i % 4 ? 3.37 : 3.35, i % 4 ? .052 : .13, i * Math.PI / 24, .006);

  const makeChip = makeChips();
  const markers = noteKeys.map((note) => {
    const chip = makeChip();
    chip.tint(note);
    scene.add(chip.group);
    return { group: chip.group, order: boardNotes.indexOf(note) };
  });
  const bodyMarkers = Object.entries(bodyPositions).map(([body, [x, z, scale]]) => {
    const { group } = makeChip();
    group.position.set(x, chipHeight * scale, z);
    group.scale.setScalar(scale);
    scene.add(group);
    return { body, group, scale };
  });
  const votes: ReturnType<typeof makeChip>[] = [];
  const prefs = window.matchMedia("(prefers-reduced-motion: reduce)");
  const target = new THREE.Vector3();
  const eye = new THREE.Vector3();
  const look = new THREE.Vector3();
  let state: TableState = { stage: "home" };
  let layout: VoteChip[] = [];
  let span: number = poses.home.span;
  let aspect = 1;
  let frame = 0;
  let deadline = 0;
  let last = 0;
  let currentStage: TableStage | undefined;
  let ballotStarted = 0;
  let ready = false;
  let lost = false;

  function render(now: number) {
    frame = 0;
    if (lost) return;
    const pose = poses[state.stage];
    const previous = currentStage;
    const snap = !previous || prefs.matches || now >= deadline;
    const dt = last ? Math.min(50, now - last) : 16;
    const amount = snap ? 1 : 1 - Math.exp(-dt / 105);
    const turn = snap ? 1 : 1 - Math.exp(-dt / 175);
    last = now;
    eye.fromArray(pose.eye);
    look.fromArray(pose.target);
    camera.position.lerp(eye, amount);
    target.lerp(look, amount);
    camera.lookAt(target);
    span = THREE.MathUtils.lerp(span, pose.span, amount);
    const shownSpan = Math.max(span, sceneMinimumWidth(state.stage) / aspect);
    camera.left = -shownSpan * aspect / 2;
    camera.right = -camera.left;
    camera.top = shownSpan / 2;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    cup.position.x = THREE.MathUtils.lerp(cup.position.x, pose.cup[0], amount);
    cup.position.z = THREE.MathUtils.lerp(cup.position.z, pose.cup[1], amount);
    cup.rotation.y = THREE.MathUtils.lerp(cup.rotation.y, state.stage === "reveal" ? -.78 : -.47, amount);
    guides.position.set(cup.position.x, 0, cup.position.z);
    guides.scale.setScalar(state.stage === "waiting" || state.stage === "reveal" ? .81 : 1);
    const animateBallot = state.stage === "ballot" && !prefs.matches;
    const ballotElapsed = now - ballotStarted;
    const ballotExiting = state.ballotExiting === true;
    const chipScale = (index: number) => animateBallot ? ballotChipScale(ballotElapsed, index, ballotExiting) : 1;
    const choosingBody = state.stage === "ballot" && state.bodyChoice !== undefined;
    const markerStage = state.stage === "home" || (state.stage === "ballot" && !choosingBody);
    markers.forEach(({ group: chip, order }, i) => {
      const note = noteKeys[i];
      const angle = .29 + i * (Math.PI - .58) / (markers.length - 1);
      const [x, z] = state.stage === "ballot" ? notePositions[note] : [Math.cos(angle) * 2.83, Math.sin(angle) * 2.83];
      const selected = state.picks?.includes(note) || state.prediction === note;
      const scale = chipScale(order);
      chip.visible = markerStage && scale > 0;
      eye.set(x, chipHeight + (selected ? .27 : 0), z);
      if (!chip.userData.placed) {
        chip.position.copy(eye);
        chip.userData.placed = true;
        chip.rotation.x = Math.PI;
        chip.rotation.y = i * .26;
      }
      chip.position.lerp(eye, amount);
      const lift = Math.max(0, (chip.position.y - chipHeight) / .27);
      chip.scale.setScalar((1 + .07 * lift) * scale);
    });
    bodyMarkers.forEach(({ body, group, scale }, index) => {
      const visibility = chipScale(index);
      group.visible = choosingBody && visibility > 0;
      group.scale.setScalar(scale * visibility);
      const raised = body === state.bodyChoice ? .27 : 0;
      group.position.y = THREE.MathUtils.lerp(group.position.y, chipHeight * scale + raised, amount);
    });

    const revealed = state.stage === "reveal";
    layout.forEach(({ x, z, scale, note, startX, startZ }, index) => {
      let chip = votes[index];
      if (!chip) {
        chip = votes[index] = makeChip();
        scene.add(chip.group);
      }
      const { group } = chip;
      if (!group.visible || !group.userData.placed) {
        group.position.set(startX, chipHeight * scale, previous ? startZ + .65 : startZ);
        group.rotation.x = revealed && !previous ? Math.PI : 0;
        group.scale.setScalar(scale);
        group.userData.placed = true;
      }
      if (note) chip.tint(note);
      group.visible = true;
      group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, revealed ? Math.PI : 0, turn);
      const lift = Math.sin(group.rotation.x) * .41 * scale;
      eye.set(x, chipHeight * scale + lift, z);
      group.position.lerp(eye, amount);
      group.scale.setScalar(THREE.MathUtils.lerp(group.scale.x, scale, amount));
    });
    votes.forEach(({ group }, index) => { if (index >= layout.length) group.visible = false; });
    currentStage = state.stage;
    try {
      renderer.render(scene, camera);
    } catch {
      lost = true;
      onReady(false);
      return;
    }
    if (!ready) {
      ready = true;
      onReady(true);
    }
    const ballotDuration = ballotExiting ? ballotMotion.exit : ballotMotion.enter + (boardNotes.length - 1) * ballotMotion.stagger;
    if (!snap || (animateBallot && ballotElapsed < ballotDuration)) frame = requestAnimationFrame(render);
  }

  function redraw() {
    if (!lost && !frame) frame = requestAnimationFrame(render);
  }
  function resize() {
    const { clientWidth: width, clientHeight: height } = element;
    if (!width || !height) return;
    aspect = width / height;
    renderer.setSize(width, height, false);
    redraw();
  }
  function lose(event: Event) {
    event.preventDefault();
    lost = true;
    ready = false;
    onReady(false);
  }
  function restore() {
    lost = false;
    redraw();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(element);
  renderer.domElement.addEventListener("webglcontextlost", lose);
  renderer.domElement.addEventListener("webglcontextrestored", restore);
  prefs.addEventListener("change", redraw);
  resize();
  return {
    update(next: TableState) {
      const now = performance.now();
      if (next.stage === "ballot" && (state.stage !== "ballot" || next.ballotExiting !== state.ballotExiting)) {
        ballotStarted = now;
      }
      state = next;
      layout = layoutVotes(next.stage, next.voteCount ?? 0, next.result);
      deadline = now + 760;
      redraw();
    },
    dispose() {
      observer.disconnect();
      prefs.removeEventListener("change", redraw);
      cancelAnimationFrame(frame);
      renderer.domElement.removeEventListener("webglcontextlost", lose);
      renderer.domElement.removeEventListener("webglcontextrestored", restore);
      const resources = new Set<{ dispose(): void }>();
      scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        resources.add(object.geometry);
        resources.add(object.material);
        if (object.material.map) resources.add(object.material.map);
      });
      resources.forEach((resource) => resource.dispose());
      key.shadow.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}

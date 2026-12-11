"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { chipHeight, chipRadius, layoutVotes, minimumWidth, poses, type TableState } from "./table-layout";
import type { mountTable } from "./table-scene";

function StillVotes({ stage, voteCount, result }: TableState) {
  const chips = layoutVotes(stage, voteCount ?? 0, result);
  if (!chips.length) return null;

  // Project the same chip positions with the static plate's orthographic camera.
  const { eye, target, span } = poses[stage];
  const dx = eye[0] - target[0];
  const dy = eye[1] - target[1];
  const dz = eye[2] - target[2];
  const horizontal = Math.hypot(dx, dz);
  const distance = Math.hypot(horizontal, dy);
  const rightX = dz / horizontal;
  const rightZ = -dx / horizontal;
  const tilt = dy / distance;
  return (
    <div className="still-votes" style={{ "--span": span, "--span-min": minimumWidth, "--tilt": tilt } as CSSProperties}>
      {chips.map(({ x, z, scale, note }, i) => {
        const fromX = x - target[0];
        const fromZ = z - target[2];
        const fromY = chipHeight * scale - target[1];
        return (
          <span key={i} data-note={note} className="still-chip" style={{
            "--chip-x": fromX * rightX + fromZ * rightZ,
            "--chip-y": fromX * tilt * rightZ + fromY * horizontal / distance - fromZ * tilt * rightX,
            "--chip-diameter": chipRadius * 2 * scale,
          } as CSSProperties} />
        );
      })}
    </div>
  );
}

export function TastingTable({ stage, picks, prediction, voteCount, result }: TableState) {
  const surface = useRef<HTMLDivElement>(null);
  const controller = useRef<ReturnType<typeof mountTable> | null>(null);
  const settings = useRef<TableState>({ stage });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    settings.current = { stage, picks, prediction, voteCount, result };
    controller.current?.update(settings.current);
  }, [stage, picks, prediction, voteCount, result]);

  useEffect(() => {
    const element = surface.current;
    if (!element) return;
    let active = true;
    void import("./table-scene").then(({ mountTable }) => {
      if (!active) return;
      controller.current = mountTable(element, setReady);
      controller.current.update(settings.current);
    }).catch(() => { if (active) setReady(false); });
    return () => {
      active = false;
      controller.current?.dispose();
      controller.current = null;
    };
  }, []);

  return (
    <div className={"table-scene table-scene-" + stage} data-renderer={ready ? "three" : "static"} aria-hidden="true">
      {!ready && (
        <>
          <picture className="table-still">
            <source media="(max-width: 600px)" srcSet={"/mesa/" + stage + "-movil.webp"} />
            <img src={"/mesa/" + stage + ".webp"} alt="" />
          </picture>
          <StillVotes stage={stage} voteCount={voteCount} result={result} />
        </>
      )}
      <div className="table-canvas" ref={surface} />
    </div>
  );
}

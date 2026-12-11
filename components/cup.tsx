"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { chipHeight, chipRadius, layoutVotes, poses, projectTablePoint, sceneMinimumWidth, type TableState } from "./table-layout";
import type { mountTable } from "./table-scene";

function StillVotes({ stage, voteCount, result }: TableState) {
  const chips = layoutVotes(stage, voteCount ?? 0, result);
  if (!chips.length) return null;

  return (
    <div className="still-votes" style={{ "--span": poses[stage].span, "--span-min": sceneMinimumWidth(stage) } as CSSProperties}>
      {chips.map(({ x, z, scale, note }, i) => {
        const projected = projectTablePoint(stage, x, chipHeight * scale, z);
        return (
          <span key={i} data-note={note} className="still-chip" style={{
            "--chip-x": projected.x,
            "--chip-y": projected.y,
            "--tilt": projected.tilt,
            "--chip-diameter": chipRadius * 2 * scale,
          } as CSSProperties} />
        );
      })}
    </div>
  );
}

export function TastingTable({ stage, picks, prediction, bodyChoice, ballotExiting, voteCount, result }: TableState) {
  const surface = useRef<HTMLDivElement>(null);
  const controller = useRef<ReturnType<typeof mountTable> | null>(null);
  const settings = useRef<TableState>({ stage });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    settings.current = { stage, picks, prediction, bodyChoice, ballotExiting, voteCount, result };
    controller.current?.update(settings.current);
  }, [stage, picks, prediction, bodyChoice, ballotExiting, voteCount, result]);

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

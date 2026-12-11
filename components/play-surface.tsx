"use client";

import type { CSSProperties, ReactNode, Ref } from "react";
import type { Result } from "@/lib/tasting";
import { BallotForm, useBallot, type BallotActions } from "./ballot";
import { TastingTable } from "./cup";
import { RevealCounts, RevealDetails, RevealSummary } from "./result";
import { poses, sceneMinimumWidth } from "./table-layout";

export function PlaySurface({ play, result, heading, waiting, voteCount, simulated, after }: {
  play?: BallotActions;
  result?: Result;
  heading?: Ref<HTMLHeadingElement>;
  waiting?: ReactNode;
  voteCount?: number;
  simulated?: number;
  after?: ReactNode;
}) {
  const ballot = useBallot();
  const stage = play ? "ballot" : result ? "reveal" : "waiting";
  return (
    <div className="play-surface" data-stage={stage}>
      {play ? <BallotForm {...play} ballot={ballot} headingRef={heading} simulated={simulated} /> : (
        <>
          {result ? <RevealSummary result={result} headingRef={heading} /> : waiting}
          <div className={result ? "reveal-board" : undefined}
            style={result ? { "--board-span": poses.reveal.span, "--board-min": sceneMinimumWidth("reveal") } as CSSProperties : undefined}>
            <TastingTable stage={stage} voteCount={voteCount} result={result} />
            {result && <RevealCounts result={result} />}
          </div>
          {result && <RevealDetails result={result} simulated={simulated} />}
        </>
      )}
      {after}
    </div>
  );
}

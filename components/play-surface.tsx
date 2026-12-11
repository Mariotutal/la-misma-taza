"use client";

import type { CSSProperties, ReactNode, Ref } from "react";
import type { BagStatus, Result } from "@/lib/tasting";
import { BallotForm, useBallot, type BallotActions } from "./ballot";
import { TastingTable } from "./cup";
import { RevealBoardHeading, RevealCounts, RevealDetails, RevealSummary, type BagAction } from "./result";
import { poses, sceneMinimumWidth } from "./table-layout";

export function PlaySurface({ play, result, bagStatus, bagAction, sharePath, heading, waiting, voteCount, simulated, after }: {
  play?: BallotActions;
  result?: Result;
  bagStatus: BagStatus;
  bagAction?: BagAction;
  sharePath: string;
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
          <section aria-labelledby={result ? "reveal-board-title" : undefined}>
            {result && <RevealBoardHeading total={result.ballots.length} />}
            <div className={result ? "reveal-board" : undefined}
              style={result ? { "--board-span": poses.reveal.span, "--board-min": sceneMinimumWidth("reveal") } as CSSProperties : undefined}>
              <TastingTable stage={stage} voteCount={voteCount} result={result} />
              {result && <RevealCounts result={result} />}
            </div>
          </section>
          {result && <RevealDetails result={result} bagStatus={bagStatus} bagAction={bagAction} sharePath={sharePath} simulated={simulated} />}
        </>
      )}
      {after}
    </div>
  );
}

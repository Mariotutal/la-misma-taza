"use client";

import type { ReactNode, Ref } from "react";
import type { Result } from "@/lib/tasting";
import { BallotForm, BallotProgress, useBallot, type BallotActions } from "./ballot";
import { TastingTable } from "./cup";
import { RevealDetails, RevealSummary } from "./result";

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
      {play ? <BallotProgress step={ballot.step} /> : result ? <RevealSummary result={result} headingRef={heading} /> : waiting}
      <TastingTable stage={stage}
        picks={ballot.step === 2 ? undefined : ballot.picks}
        prediction={ballot.step === 2 ? ballot.prediction : null} voteCount={voteCount} result={result} />
      {play && <BallotForm {...play} ballot={ballot} headingRef={heading} simulated={simulated} />}
      {result && <RevealDetails result={result} simulated={simulated} />}
      {after}
    </div>
  );
}

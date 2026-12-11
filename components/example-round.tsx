"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BallotForm } from "./ballot";
import { Cup } from "./cup";
import { RevealResult } from "./result";
import { Shell } from "./shell";
import { useStageFocus } from "./use-stage-focus";
import { readBallot, tally, type Ballot, type Coffee, type Picks } from "@/lib/tasting";

const sample: Picks[] = [
  { notes: ["cacao", "naranja"], body: "ligero" },
  { notes: ["cacao", "naranja"], body: "con-cuerpo" },
  { notes: ["cacao", "flores"], body: "ligero" },
  { notes: ["cacao"], body: "con-cuerpo" },
];
const coffee: Coffee = {
  origin: "Finca Nube Clara · El Salvador (ficticia)",
  method: "filtrado",
  roasterNotes: "Cacao, naranja y un final floral.",
};
const storageKey = "taza-a-ejemplo";
type ExampleState = { ballot: Ballot; revealed: boolean } | null;

export function ExampleRound() {
  const [state, setState] = useState<ExampleState>(null);
  const [animateReveal, setAnimateReveal] = useState(false);

  useEffect(() => {
    try {
      const stored = JSON.parse(sessionStorage.getItem(storageKey) ?? "null");
      const ballot = readBallot(stored?.ballot);
      if (ballot) setState({ ballot, revealed: stored.revealed === true });
    } catch { /* The example also works when browser storage is unavailable. */ }
  }, []);

  function update(next: ExampleState) {
    setState(next);
    try {
      if (next) sessionStorage.setItem(storageKey, JSON.stringify(next));
      else sessionStorage.removeItem(storageKey);
    } catch { /* State remains available in this tab. */ }
  }

  const ballots = state ? [...sample, state.ballot] : sample;
  const result = state?.revealed ? tally(coffee, ballots, state.ballot.prediction) : undefined;
  const stage = result ? "result" : state ? "waiting" : "open";
  const { target: heading, requestedStage } = useStageFocus(stage);

  return (
    <Shell>
      <p className="sr-only" role="status" aria-atomic="true">
        {stage === "waiting" ? ballots.length + " votos recibidos." : ""}
      </p>
      <div className="play-layout">
        <Cup result={result} animate={animateReveal} />
        <div className="play-content">
          <p className="example-label">Ronda de ejemplo · votos simulados</p>
          {result ? (
            <>
              <RevealResult result={result} animate={animateReveal} headingRef={heading} />
              <div className="actions">
                <button className="secondary" onClick={() => {
                  requestedStage.current = "open";
                  setAnimateReveal(false);
                  update(null);
                }}>Volver a probar</button>
                <Link className="primary" href="/">Crear una ronda real</Link>
              </div>
            </>
          ) : state ? (
            <div className="state">
              <p className="kicker">Tu voto está listo</p>
              <h1 ref={heading} tabIndex={-1}>Tu voto se sumó a la mesa.</h1>
              <p className="vote-count">{ballots.length} votos recibidos</p>
              <div className="actions">
                <button className="primary" onClick={() => {
                  requestedStage.current = "result";
                  setAnimateReveal(true);
                  update({ ...state, revealed: true });
                }}>Revelar</button>
              </div>
            </div>
          ) : (
            <>
              <h1 ref={heading} tabIndex={-1}>Probá la taza.</h1>
              <p className="vote-count">Ya hay {sample.length} votos de ejemplo. El tuyo cambia el resultado.</p>
              <BallotForm pending={false} onVote={(ballot) => {
                requestedStage.current = "waiting";
                update({ ballot, revealed: false });
              }} />
            </>
          )}
        </div>
      </div>
    </Shell>
  );
}

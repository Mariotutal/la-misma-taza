"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { NoteGuide } from "./note-guide";
import { PlaySurface } from "./play-surface";
import { Shell } from "./shell";
import { useStageFocus } from "./use-stage-focus";
import { readBallot, tally, type Ballot, type Coffee, type Picks } from "@/lib/tasting";

const sample: Picks[] = [
  { notes: ["cacao", "naranja"], body: "ligero" },
  { notes: ["cacao", "frutal"], body: "con-cuerpo" },
  { notes: ["cacao", "flores"], body: "ligero" },
  { notes: ["cacao", "tostado"], body: "con-cuerpo", otherNote: "Té negro" },
];
const coffee: Coffee = {
  origin: "Finca Nube Clara · El Salvador (ficticia)",
  method: "filtrado",
  roasterNotes: "Mandarina, jazmín y miel.",
};
const storageKey = "taza-a-ejemplo";
type ExampleState = { ballot: Ballot; revealed: boolean; bagRevealed: boolean } | null;

export function ExampleRound() {
  const [state, setState] = useState<ExampleState>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    try {
      const stored = JSON.parse(sessionStorage.getItem(storageKey) ?? "null");
      const ballot = readBallot(stored?.ballot);
      if (ballot) {
        const revealed = stored.revealed === true;
        const bagRevealed = revealed && (stored.bagRevealed === undefined || stored.bagRevealed === true);
        setState({ ballot, revealed, bagRevealed });
      }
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
  const result = state?.revealed
    ? tally(state.bagRevealed ? coffee : { ...coffee, roasterNotes: null }, ballots, state.ballot.prediction)
    : undefined;
  const stage = result ? "result" : state ? "waiting" : "open";
  const { target: heading, requestedStage } = useStageFocus(stage);

  return (
    <Shell example>
      <PlaySurface key={attempt} result={result} heading={heading} voteCount={ballots.length} simulated={sample.length} sharePath="/ejemplo"
        bagStatus={state?.bagRevealed ? "revealed" : "hidden"}
        bagAction={state?.revealed ? { onReveal: () => update({ ...state, bagRevealed: true }) } : undefined}
        play={state ? undefined : {
          pending: false,
          onVote: (ballot) => {
            requestedStage.current = "waiting";
            update({ ballot, revealed: false, bagRevealed: false });
          },
        }}
        waiting={state && (
          <header className="waiting-head content-width">
            <h1 ref={heading} tabIndex={-1}>Tu voto está en la mesa.</h1>
            <p className="vote-count" role="status">{ballots.length} votos recibidos <span>· {sample.length} simulados</span></p>
            <button className="primary" onClick={() => {
              requestedStage.current = "result";
              update({ ...state, revealed: true });
            }}>Revelar votos <span className="arrow" aria-hidden="true" /></button>
          </header>
        )}
        after={result && state && (
          <>
            <NoteGuide picks={state.ballot.notes} />
            <div className="result-actions content-width">
              <button className="secondary" onClick={() => {
                requestedStage.current = "open";
                setAttempt((value) => value + 1);
                update(null);
              }}>Volver a probar</button>
              <Link className="primary" href="/?crear=1">Crear una ronda real <span className="arrow" aria-hidden="true" /></Link>
            </div>
          </>
        )}
      />
    </Shell>
  );
}

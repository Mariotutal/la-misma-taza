import type { CSSProperties, Ref } from "react";
import { bodies, leadingFlavors, methods, notes, type BagStatus, type Result } from "@/lib/tasting";
import { chipHeight, projectTablePoint, revealRanks, revealStartX } from "./table-layout";
import { ResultShare } from "./result-share";
import { useStageFocus } from "./use-stage-focus";

export function RevealSummary({ result, headingRef }: { result: Result; headingRef?: Ref<HTMLHeadingElement> }) {
  const leaders = leadingFlavors(result.flavors);
  const winner = new Intl.ListFormat("es").format(leaders.map(({ note }) => notes[note]));
  return (
    <header className="reveal-head content-width">
      <h1 ref={headingRef} tabIndex={-1}>
        {leaders.length === 0 ? "Nadie marcó una ficha." : (
          <>
            {leaders.length > 1 && "Hubo empate entre "}
            <strong className="reveal-winner" data-note={leaders.length === 1 ? leaders[0].note : undefined}>{winner}</strong>
            {leaders.length === 1 ? " fue la más marcada." : "."}
          </>
        )}
      </h1>
    </header>
  );
}

export function RevealBoardHeading({ total }: { total: number }) {
  return (
    <header className="reveal-board-head content-width">
      <h2 id="reveal-board-title">Lo que marcó la mesa</h2>
      <p className="reveal-people"><strong>{total}</strong> {total === 1 ? "persona" : "personas"}</p>
      <p className="sr-only" id="reveal-board-help">Cada persona podía marcar hasta dos fichas.</p>
    </header>
  );
}

export function RevealCounts({ result }: { result: Result }) {
  const total = result.ballots.length;
  return (
    <ul className="reveal-counts" aria-label="Recuento de notas de la mesa" aria-describedby="reveal-board-help">
      {revealRanks(result).map(({ note, count, z }) => {
        const { y } = projectTablePoint("reveal", revealStartX, chipHeight, z);
        const label = note === "empty" ? "Sin ficha" : notes[note];
        return (
          <li key={note} data-note={note} style={{ "--row-y": y } as CSSProperties}>
            <span className="reveal-note">{label}</span>
            <strong className="reveal-number">
              <span aria-hidden="true">{count}</span>
              <span className="sr-only">{count} de {total} {total === 1 ? "persona" : "personas"}</span>
            </strong>
          </li>
        );
      })}
    </ul>
  );
}

export type BagAction = { onReveal: () => void; pending?: boolean; error?: string };

function PredictionPanel({ result }: { result: Result }) {
  const { viewerPrediction, predictionOutcome, flavors, ballots } = result;
  if (!viewerPrediction) return null;
  const count = flavors.find(({ note }) => note === viewerPrediction)?.count ?? 0;
  return (
    <section className="prediction-panel" aria-labelledby="prediction-title">
      <h2 id="prediction-title">Tu predicción</h2>
      <p className="prediction-note" data-note={viewerPrediction}>{notes[viewerPrediction]}</p>
      <div className="prediction-feedback">
        <p>{count} de {ballots.length} {count === 1 ? "la marcó" : "la marcaron"}</p>
        {predictionOutcome === "correcta" && <strong>¡Acertaste!</strong>}
      </div>
    </section>
  );
}

function BagNotes({ status, notes, action }: { status: BagStatus; notes: string | null; action?: BagAction }) {
  const { target: heading, requestedStage } = useStageFocus(status);
  if (status === "none") return null;

  return (
    <section className="bag-notes" aria-labelledby="bag-notes-title">
      <h2 id="bag-notes-title" className="bag-source" ref={heading} tabIndex={-1}>De la bolsa</h2>
      {status === "revealed" ? (
        <p className="bag-profile">{notes}</p>
      ) : action ? (
        <>
          <button className="primary" type="button" disabled={action.pending} onClick={() => {
            requestedStage.current = "revealed";
            action.onReveal();
          }}>{action.pending ? "Mostrando…" : "Mostrar notas de la bolsa"}</button>
          {action.error && <p className="error" role="alert">{action.error}</p>}
        </>
      ) : <p className="hint">A la espera del anfitrión.</p>}
    </section>
  );
}

export function RevealDetails({ result, bagStatus, bagAction, sharePath, simulated = 0 }: {
  result: Result; bagStatus: BagStatus; bagAction?: BagAction; sharePath: string; simulated?: number;
}) {
  const { ballots, bodyCounts, coffee, flavors, viewerPrediction } = result;
  const unvoted = flavors.filter(({ count }) => count === 0);
  return (
    <div className="result-details content-width">
      {(viewerPrediction || bagStatus !== "none") && (
        <div className="result-context" data-paired={Boolean(viewerPrediction) && bagStatus !== "none"}>
          <PredictionPanel result={result} />
          <BagNotes status={bagStatus} notes={coffee.roasterNotes} action={bagAction} />
        </div>
      )}
      <ResultShare result={result} bagStatus={bagStatus} path={sharePath} simulated={simulated} />
      <section className="coffee-details" aria-label="El café de la ronda">
        <dl>
          <div><dt>Café u origen</dt><dd>{coffee.origin}</dd></div>
          <div><dt>Método</dt><dd>{coffee.methodDetail || methods[coffee.method]}</dd></div>
        </dl>
      </section>
      <div className="result-tallies">
        <section>
          <h2>El cuerpo de la taza</h2>
          <ul className="tally">
            {(Object.keys(bodies) as (keyof typeof bodies)[]).map((value) => (
              <li key={value}>
                <span>{bodies[value]}</span>
                <div className="bar" aria-hidden="true"><span style={{ width: (bodyCounts[value] / ballots.length * 100) + "%" }} /></div>
                <span>{bodyCounts[value]}</span>
              </li>
            ))}
          </ul>
        </section>
        {unvoted.length > 0 && (
          <details className="unvoted">
            <summary>Fichas que nadie marcó ({unvoted.length})</summary>
            <p className="hint">{unvoted.map(({ note }) => notes[note]).join(" · ")}</p>
          </details>
        )}
      </div>
      <section className="tasters-section">
        <h2>Así lo sintió cada persona</h2>
        <ul className="tasters">
          {ballots.map((ballot, index) => (
            <li key={index}>
              <strong>{simulated && index === simulated ? "Tu voto" : "Catador " + (index + 1)}
                {index < simulated && <small>Simulado</small>}
              </strong>
              <div>
                <p>{ballot.notes.length ? ballot.notes.map((note) => notes[note]).join(" · ") : "Sin fichas marcadas"}</p>
                {ballot.otherNote && <p className="other-note-result">Otra nota · {ballot.otherNote}</p>}
              </div>
              <span className="hint">{bodies[ballot.body]}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

import type { CSSProperties, Ref } from "react";
import { bodies, methods, notes, type BagStatus, type Result } from "@/lib/tasting";
import { chipHeight, projectTablePoint, revealRanks, revealStartX } from "./table-layout";
import { useStageFocus } from "./use-stage-focus";

export function RevealSummary({ result, headingRef }: { result: Result; headingRef?: Ref<HTMLHeadingElement> }) {
  const { ballots, flavors, predictionOutcome, viewerPrediction } = result;
  const leaders = flavors.filter(({ count }) => count > 0 && count === flavors[0].count);
  const winner = new Intl.ListFormat("es").format(leaders.map(({ note }) => notes[note]));
  return (
    <header className="reveal-head content-width">
      <h1 ref={headingRef} tabIndex={-1}>
        {predictionOutcome === "correcta" && "¡Acertaste! "}
        {leaders.length === 0 ? "Nadie marcó una ficha." : (
          <>
            {leaders.length === 1 ? "La ficha más marcada fue " : "Hubo empate entre "}
            <strong className="reveal-winner" data-note={leaders.length === 1 ? leaders[0].note : undefined}>{winner}</strong>.
          </>
        )}
      </h1>
      <p className="hint">
        {ballots.length} {ballots.length === 1 ? "persona votó" : "personas votaron"}
        {viewerPrediction && predictionOutcome !== "correcta" && " · Tu predicción: " + notes[viewerPrediction]}
      </p>
    </header>
  );
}

export function RevealCounts({ result }: { result: Result }) {
  return (
    <ul className="reveal-counts" aria-label="Recuento de notas de la mesa">
      {revealRanks(result).map(({ note, count, z }) => {
        const { y } = projectTablePoint("reveal", revealStartX, chipHeight, z);
        return (
          <li key={note} data-note={note} style={{ "--row-y": y } as CSSProperties}>
            <span>{note === "empty" ? "Sin ficha" : notes[note]}</span>
            <strong>{count}<span className="sr-only"> {count === 1 ? "persona" : "personas"}</span></strong>
          </li>
        );
      })}
    </ul>
  );
}

export type BagAction = { onReveal: () => void; pending?: boolean; error?: string };

function BagNotes({ status, notes, action }: { status: BagStatus; notes: string | null; action?: BagAction }) {
  const { target: heading, requestedStage } = useStageFocus(status);
  if (status === "none") return null;

  return (
    <section className="bag-notes" aria-labelledby="bag-notes-title">
      <h2 id="bag-notes-title" ref={heading} tabIndex={-1}>Notas de la bolsa</h2>
      {status === "revealed" ? (
        <>
          <p className="bag-profile">{notes}</p>
          <p className="hint">El perfil publicado por el tostador para este café.</p>
        </>
      ) : action ? (
        <>
          <p className="hint">Compará primero lo que sintió la mesa. Cuando quieras, mostrá las notas del tostador.</p>
          <button className="primary" type="button" disabled={action.pending} onClick={() => {
            requestedStage.current = "revealed";
            action.onReveal();
          }}>{action.pending ? "Mostrando…" : "Mostrar notas de la bolsa"}</button>
          {action.error && <p className="error" role="alert">{action.error}</p>}
        </>
      ) : <p className="hint">El anfitrión mostrará las notas de la bolsa.</p>}
    </section>
  );
}

export function RevealDetails({ result, bagStatus, bagAction, simulated = 0 }: {
  result: Result; bagStatus: BagStatus; bagAction?: BagAction; simulated?: number;
}) {
  const { ballots, body, bodyCounts, coffee, flavors } = result;
  const unvoted = flavors.filter(({ count }) => count === 0);
  return (
    <div className="result-details content-width">
      <p className="hint count-caption">El recuento muestra personas por ficha. Cada una podía marcar hasta dos.</p>
      <BagNotes status={bagStatus} notes={coffee.roasterNotes} action={bagAction} />
      <section className="coffee-details" aria-label="El café de la ronda">
        <dl>
          <div><dt>Café u origen</dt><dd>{coffee.origin}</dd></div>
          <div><dt>Método</dt><dd>{coffee.methodDetail || methods[coffee.method]}</dd></div>
        </dl>
      </section>
      <div className="result-tallies">
        <section>
          <h2>El cuerpo de la taza</h2>
          <p className="hint">{body === "dividida" ? "La mesa quedó dividida" : "La mayoría sintió un café " + bodies[body].toLowerCase()}.</p>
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

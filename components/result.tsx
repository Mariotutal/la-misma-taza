import type { Ref } from "react";
import { bodies, methods, notes, type Result } from "@/lib/tasting";

export function RevealResult({ result, animate = false, headingRef }: {
  result: Result;
  animate?: boolean;
  headingRef?: Ref<HTMLHeadingElement>;
}) {
  const { ballots, body, bodyCounts, coffee, flavors, predictionOutcome, viewerPrediction } = result;
  const tasted = flavors.filter(({ count }) => count > 0);
  const unvoted = flavors.filter(({ count }) => count === 0);
  return (
    <div className={animate ? "result result-animated" : "result"} aria-label="Resultados de la cata">
      <div className="result-header">
        <p className="kicker">La mesa habló</p>
        <h1 ref={headingRef} tabIndex={-1}>Así supo la taza.</h1>
        <p className="hint">{ballots.length} {ballots.length === 1 ? "catador" : "catadores"}</p>
      </div>
      <section className="result-section coffee-details">
        <p className="kicker">El café de hoy</p>
        <h2>{coffee.origin}</h2>
        <p>{methods[coffee.method]}</p>
        {coffee.roasterNotes && <p className="hint">Notas del tostador · {coffee.roasterNotes}</p>}
      </section>
      <section className="result-section">
        <h2>Notas más elegidas</h2>
        {tasted.length ? (
          <>
            <ul className="tally">
              {tasted.map(({ note, count }) => (
                <li key={note} data-note={note}>
                  <div className="tally-label"><span>{notes[note]}</span><span>{count} {count === 1 ? "persona" : "personas"}</span></div>
                  <div className="bar" aria-hidden="true"><span style={{ width: (count / ballots.length * 100) + "%" }} /></div>
                </li>
              ))}
            </ul>
            {unvoted.length > 0 && (
              <details className="unvoted">
                <summary>Notas sin votos ({unvoted.length})</summary>
                <p className="hint">{unvoted.map(({ note }) => notes[note]).join(" · ")}</p>
              </details>
            )}
          </>
        ) : <p>No hubo una nota ganadora.</p>}
      </section>
      <section className="result-section">
        <h2>El cuerpo de la taza</h2>
        <p>{body === "dividida" ? "La mesa quedó dividida" : "La mayoría sintió un café " + bodies[body].toLowerCase()}.</p>
        <p className="hint">Ligero · {bodyCounts.ligero} / Con cuerpo · {bodyCounts["con-cuerpo"]}</p>
      </section>
      {viewerPrediction && (
        <section className="result-section prediction">
          <h2>Tu predicción · {notes[viewerPrediction]}</h2>
          <p>{predictionOutcome === "correcta" ? "¡Acertaste!" : predictionOutcome === "incorrecta"
            ? "La mesa eligió otra nota." : "No hubo una nota ganadora."}</p>
        </section>
      )}
      <section className="result-section">
        <h2>Así lo sintió cada persona</h2>
        <ul className="tasters">
          {ballots.map((ballot, index) => (
            <li key={index}><strong>Catador {index + 1}</strong><span>{ballot.notes.length
              ? ballot.notes.map((note) => notes[note]).join(" · ") : "Sin nota distinguida"} <small> / {bodies[ballot.body]}</small></span></li>
          ))}
        </ul>
      </section>
    </div>
  );
}

import type { Ref } from "react";
import { bodies, methods, notes, type Result } from "@/lib/tasting";

export function RevealSummary({ result, headingRef }: { result: Result; headingRef?: Ref<HTMLHeadingElement> }) {
  const { ballots, flavors, predictionOutcome, viewerPrediction } = result;
  const leaders = flavors.filter(({ count }) => count > 0 && count === flavors[0].count);
  return (
    <header className="reveal-head content-width">
      <div className="reveal-title">
        <h1 ref={headingRef} tabIndex={-1}>Así supo la taza.</h1>
        <p className="hint">{ballots.length} {ballots.length === 1 ? "voto" : "votos"}</p>
      </div>
      <dl className="comparison">
        {viewerPrediction && <div>
          <dt>Tu predicción</dt>
          <dd data-note={viewerPrediction}>{notes[viewerPrediction]}</dd>
          <dd className="comparison-detail">{predictionOutcome === "correcta" ? "¡Acertaste!" : predictionOutcome === "incorrecta"
            ? "La mesa eligió otra nota." : "No hubo una nota ganadora."}</dd>
        </div>}
        <div>
          <dt>Lo que eligió la mesa</dt>
          <dd data-note={leaders[0]?.note}>{leaders.length ? leaders.map(({ note }) => notes[note]).join(" · ") : "Sin nota ganadora"}</dd>
          {leaders.length > 0 && <dd className="comparison-detail">
            {leaders.length > 1 && "Empate · "}{leaders[0].count} {leaders[0].count === 1 ? "voto" : "votos"}{leaders.length > 1 && " por nota"}
          </dd>}
        </div>
      </dl>
    </header>
  );
}

export function RevealDetails({ result, simulated = 0 }: { result: Result; simulated?: number }) {
  const { ballots, body, bodyCounts, coffee, flavors } = result;
  const tasted = flavors.filter(({ count }) => count > 0);
  const unvoted = flavors.filter(({ count }) => count === 0);
  return (
    <div className="result-details content-width">
      <section className="coffee-details" aria-label="El café de la ronda">
        <dl>
          <div><dt>Origen</dt><dd>{coffee.origin}</dd></div>
          <div><dt>Método</dt><dd>{methods[coffee.method]}</dd></div>
          {coffee.roasterNotes && <div><dt>Notas del tostador</dt><dd>{coffee.roasterNotes}</dd></div>}
        </dl>
      </section>
      <div className="result-tallies">
        <section>
          <h2>Notas más elegidas</h2>
          {tasted.length ? (
            <ul className="tally">
              {tasted.map(({ note, count }) => (
                <li key={note} data-note={note}>
                  <span>{notes[note]}</span>
                  <div className="bar" aria-hidden="true"><span style={{ width: (count / ballots.length * 100) + "%" }} /></div>
                  <span>{count}</span>
                </li>
              ))}
            </ul>
          ) : <p>No hubo una nota ganadora.</p>}
          {unvoted.length > 0 && (
            <details className="unvoted">
              <summary>Notas sin votos ({unvoted.length})</summary>
              <p className="hint">{unvoted.map(({ note }) => notes[note]).join(" · ")}</p>
            </details>
          )}
        </section>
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
      </div>
      <section className="tasters-section">
        <h2>Así lo sintió cada persona</h2>
        <ul className="tasters">
          {ballots.map((ballot, index) => (
            <li key={index}>
              <strong>{simulated && index === simulated ? "Tu voto" : "Catador " + (index + 1)}
                {index < simulated && <small>Simulado</small>}
              </strong>
              <span>{ballot.notes.length ? ballot.notes.map((note) => notes[note]).join(" · ") : "Sin nota distinguida"}</span>
              <span className="hint">{bodies[ballot.body]}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

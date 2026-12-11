"use client";

import { useEffect, useState, type CSSProperties, type FormEvent, type Ref } from "react";
import { bodies, notes, otherNoteLimit, type Ballot, type Body, type Note } from "@/lib/tasting";
import { TastingTable } from "./cup";
import { ballotMotion, boardNotes, bodyPositions, chipRadius, notePositions, poses, sceneMinimumWidth } from "./table-layout";
import { useStageFocus } from "./use-stage-focus";

const steps = ["Notas", "Cuerpo", "Predicción"];
const questions = ["¿Qué notas sentiste?", "¿Qué peso sentiste en boca?", "¿Qué ficha marcará más gente?"];
function chipStyle([x, z, scale = 1]: readonly [number, number, number?], index: number) {
  return {
    "--chip-x": x, "--chip-z": z, "--chip-size": 2 * chipRadius * scale,
    "--chip-delay": `${index * ballotMotion.stagger}ms`,
  } as CSSProperties;
}

export function useBallot() {
  const [step, setStep] = useState(0);
  const [nextStep, setNextStep] = useState<number | null>(null);
  const [picks, setPicks] = useState<Note[]>([]);
  const [none, setNone] = useState(false);
  const [otherNote, setOtherNote] = useState("");
  const [body, setBody] = useState<Body | null>(null);
  const [prediction, setPrediction] = useState<Note | null>(null);
  const { target: heading, requestedStage } = useStageFocus(String(step));

  useEffect(() => {
    if (nextStep === null) return;
    const timer = window.setTimeout(() => {
      requestedStage.current = String(nextStep);
      setStep(nextStep);
      setNextStep(null);
    }, ballotMotion.exit);
    return () => window.clearTimeout(timer);
  }, [nextStep, requestedStage]);

  function go(next: number) {
    if (nextStep !== null) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      requestedStage.current = String(next);
      setStep(next);
    } else {
      setNextStep(next);
    }
  }

  function pick(note: Note) {
    setNone(false);
    setPicks((current) => {
      if (current.includes(note)) return current.filter((value) => value !== note);
      return current.length === 2 ? current : [...current, note];
    });
  }

  function pickNone() {
    setNone((value) => !value);
    setPicks([]);
  }

  return { step, exiting: nextStep !== null, picks, none, otherNote, body, prediction, heading, go, pick, pickNone, setOtherNote, setBody, setPrediction };
}

export type BallotActions = {
  onVote: (ballot: Ballot) => void;
  pending: boolean;
  error?: string;
};

export function BallotForm({ ballot, onVote, pending, error, headingRef, simulated }: BallotActions & {
  ballot: ReturnType<typeof useBallot>;
  headingRef?: Ref<HTMLHeadingElement>;
  simulated?: number;
}) {
  const { step, exiting, picks, none, otherNote, body, prediction, go, pick, pickNone, setOtherNote, setBody, setPrediction, heading } = ballot;
  const blocked = pending || exiting;
  const described = none || picks.length > 0 || Boolean(otherNote.trim());
  const valid = step === 0 ? described : step === 1 ? body !== null : prediction !== null;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!valid || blocked) return;
    if (step < 2) go(step + 1);
    else if (body && prediction && described) onVote({ notes: picks, body, prediction, otherNote: otherNote.trim() || null });
  }

  return (
    <form className="ballot content-width" onSubmit={submit}>
      <div className="ballot-head">
        <h1 id="pregunta" ref={step === 0 && headingRef ? (element) => {
          heading.current = element;
          if (typeof headingRef === "function") headingRef(element);
          else headingRef.current = element;
        } : heading} tabIndex={-1}>{questions[step]}</h1>
        <div className="ballot-meta">
          <p className="hint" id="indicacion">
            {step === 0 ? "Olé y probá el café. Elegí hasta dos fichas." : step === 1 ? "Pensá en cómo se sintió al tomar un sorbo." : "El acierto se decide con las fichas de la mesa."}
          </p>
          <p className="ballot-progress">{steps[step]} · {step + 1} de {steps.length}</p>
        </div>
      </div>
      <div className="ballot-board" style={{
        "--board-span": poses.ballot.span, "--board-min": sceneMinimumWidth("ballot"),
        "--chip-enter": `${ballotMotion.enter}ms`, "--chip-exit": `${ballotMotion.exit}ms`,
      } as CSSProperties}>
        <TastingTable stage="ballot" picks={step === 0 ? picks : undefined}
          prediction={step === 2 ? prediction : undefined} bodyChoice={step === 1 ? body : undefined} ballotExiting={exiting} />
        <fieldset key={step} className="ballot-chips" data-motion={exiting ? "exit" : "enter"} disabled={blocked}
          aria-labelledby="pregunta" aria-describedby="indicacion">
          {step === 0 && boardNotes.map((note, index) => (
            <button key={note} type="button" className="board-choice" data-note={note} style={chipStyle(notePositions[note], index)}
              aria-pressed={picks.includes(note)} disabled={picks.length === 2 && !picks.includes(note)} onClick={() => pick(note)}>
              <span>{notes[note]}</span>
            </button>
          ))}
          {step === 1 && (Object.keys(bodies) as Body[]).map((value, index) => (
            <label key={value} className="board-choice" style={chipStyle(bodyPositions[value], index)}>
              <input type="radio" name="cuerpo" checked={body === value} onChange={() => setBody(value)} />
              <span>{bodies[value]}</span>
            </label>
          ))}
          {step === 2 && boardNotes.map((note, index) => (
            <label key={note} className="board-choice" data-note={note} style={chipStyle(notePositions[note], index)}>
              <input type="radio" name="prediccion" checked={prediction === note} onChange={() => setPrediction(note)} />
              <span>{notes[note]}</span>
            </label>
          ))}
        </fieldset>
      </div>
      {step === 0 && (
        <details className="other-note">
          <summary>{otherNote.trim() ? "Editar otra nota" : "Anotar otra nota"}</summary>
          <label className="input-label">
            ¿Qué aroma o sabor te recordó el café?
            <input value={otherNote} onChange={(event) => setOtherNote(event.target.value)} maxLength={otherNoteLimit}
              disabled={blocked} placeholder="Ej. Canela" aria-describedby="otra-nota-ayuda" />
          </label>
          <small className="hint field-help" id="otra-nota-ayuda">Se muestra al revelar, aparte del recuento de fichas.</small>
        </details>
      )}
      {error && <p className="error" role="alert">{error}</p>}
      <div className="ballot-actions">
        {step > 0 ? (
          <button className="text-action" type="button" disabled={blocked} onClick={() => go(step - 1)}>
            <span className="arrow arrow-back" aria-hidden="true" /> Atrás
          </button>
        ) : (
          <button className="text-action underlined" type="button" aria-pressed={none} disabled={blocked} onClick={pickNone}>
            Ninguna de estas fichas
          </button>
        )}
        <button className="primary" disabled={blocked || !valid}>
          {pending ? "Guardando…" : step === 2 ? "Enviar mi voto" : "Seguir"}
          <span className="arrow" aria-hidden="true" />
        </button>
      </div>
      {step === 0 && !!simulated && <p className="hint ballot-simulated">{simulated} votos simulados</p>}
    </form>
  );
}

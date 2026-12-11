"use client";

import { useState, type FormEvent, type Ref } from "react";
import { bodies, noteKeys, notes, type Ballot, type Body, type Note } from "@/lib/tasting";
import { useStageFocus } from "./use-stage-focus";

const steps = ["Notas", "Cuerpo", "Predicción"];
const questions = ["¿Qué notas sentiste?", "¿Cómo se sintió el café?", "¿Qué nota votará más gente?"];

export function useBallot() {
  const [step, setStep] = useState(0);
  const [picks, setPicks] = useState<Note[]>([]);
  const [none, setNone] = useState(false);
  const [body, setBody] = useState<Body | null>(null);
  const [prediction, setPrediction] = useState<Note | null>(null);
  const focus = useStageFocus(String(step));

  function go(next: number) {
    focus.requestedStage.current = String(next);
    setStep(next);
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

  return { step, picks, none, body, prediction, heading: focus.target, go, pick, pickNone, setBody, setPrediction };
}

export function BallotProgress({ step }: { step: number }) {
  return (
    <ol className="ballot-progress content-width" aria-label="Pasos de la votación">
      {steps.map((name, i) => (
        <li key={name} aria-current={step === i ? "step" : undefined} data-passed={i < step}>
          <span>{i + 1}</span>{name}
        </li>
      ))}
    </ol>
  );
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
  const { step, picks, none, body, prediction, go, pick, pickNone, setBody, setPrediction, heading } = ballot;
  const valid = step === 0 ? none || picks.length > 0 : step === 1 ? body !== null : prediction !== null;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!valid || pending) return;
    if (step < 2) go(step + 1);
    else if (body && prediction && (none || picks.length)) onVote({ notes: picks, body, prediction });
  }

  return (
    <form className="ballot content-width" onSubmit={submit}>
      <h1 id="pregunta" ref={step === 0 && headingRef ? (element) => {
        heading.current = element;
        if (typeof headingRef === "function") headingRef(element);
        else headingRef.current = element;
      } : heading} tabIndex={-1}>{questions[step]}</h1>
      <p className="ballot-hint" id="indicacion">
        {step === 0 ? "Elegí hasta dos notas." : step === 1 ? "Elegí cómo se sintió en la boca." : "Elegí una nota, aunque vos no la hayas sentido."}
      </p>
      <fieldset disabled={pending} aria-labelledby="pregunta" aria-describedby="indicacion">
        {step === 0 && (
          <>
            <div className="choices note-choices">
              {noteKeys.map((note) => (
                <button key={note} type="button" className="choice note-choice" data-note={note}
                  aria-pressed={picks.includes(note)} disabled={picks.length === 2 && !picks.includes(note)}
                  onClick={() => pick(note)}>{notes[note]}</button>
              ))}
            </div>
            <button type="button" className="choice none-choice" aria-pressed={none} onClick={pickNone}>
              No distinguí una nota
            </button>
          </>
        )}
        {step === 1 && (
          <div className="choices body-choices">
            {(Object.keys(bodies) as Body[]).map((value) => (
              <label key={value} className="radio-choice">
                <input type="radio" name="cuerpo" checked={body === value} onChange={() => setBody(value)} />
                <span className="choice">{bodies[value]}</span>
              </label>
            ))}
          </div>
        )}
        {step === 2 && (
          <div className="choices note-choices">
            {noteKeys.map((note) => (
              <label key={note} className="radio-choice" data-note={note}>
                <input type="radio" name="prediccion" checked={prediction === note} onChange={() => setPrediction(note)} />
                <span className="choice note-choice">{notes[note]}</span>
              </label>
            ))}
          </div>
        )}
      </fieldset>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="ballot-actions">
        {step > 0 ? (
          <button className="text-action" type="button" disabled={pending} onClick={() => go(step - 1)}>
            <span className="arrow arrow-back" aria-hidden="true" /> Atrás
          </button>
        ) : <span className="hint">{simulated ? simulated + " votos simulados" : null}</span>}
        <button className="primary" disabled={pending || !valid}>
          {pending ? "Guardando…" : step === 2 ? "Enviar mi voto" : "Seguir"}
          <span className="arrow" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}

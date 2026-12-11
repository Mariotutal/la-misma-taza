"use client";

import { useState, type FormEvent } from "react";
import { bodies, noteKeys, notes, type Ballot, type Body, type Note } from "@/lib/tasting";

export function BallotForm({ onVote, pending, error }: {
  onVote: (ballot: Ballot) => void;
  pending: boolean;
  error?: string;
}) {
  const [picks, setPicks] = useState<Note[]>([]);
  const [none, setNone] = useState(false);
  const [body, setBody] = useState<Body | null>(null);
  const [prediction, setPrediction] = useState<Note | null>(null);

  function pick(note: Note) {
    setNone(false);
    setPicks((current) => {
      if (current.includes(note)) return current.filter((value) => value !== note);
      return current.length === 2 ? current : [...current, note];
    });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (body && prediction && (none || picks.length)) onVote({ notes: picks, body, prediction });
  }

  return (
    <form className="ballot" onSubmit={submit}>
      <fieldset disabled={pending}>
        <legend>¿Qué sabores sentiste?</legend>
        <p className="hint">Elegí hasta dos notas.</p>
        <div className="choices">
          {noteKeys.map((note) => (
            <button key={note} type="button" className="choice" data-note={note} aria-pressed={picks.includes(note)}
              disabled={picks.length === 2 && !picks.includes(note)} onClick={() => pick(note)}>{notes[note]}</button>
          ))}
          <button type="button" className="choice" aria-pressed={none}
            onClick={() => { setNone((value) => !value); setPicks([]); }}>No distinguí una nota</button>
        </div>
      </fieldset>
      <fieldset disabled={pending}>
        <legend>¿Cómo se sintió el café?</legend>
        <div className="choices">
          {(Object.keys(bodies) as Body[]).map((value) => (
            <button key={value} type="button" className="choice" aria-pressed={body === value}
              onClick={() => setBody(value)}>{bodies[value]}</button>
          ))}
        </div>
      </fieldset>
      <fieldset disabled={pending}>
        <legend>¿Cuál será la nota más elegida?</legend>
        <div className="choices">
          {noteKeys.map((note) => (
            <button key={note} type="button" className="choice" data-note={note} aria-pressed={prediction === note}
              onClick={() => setPrediction(note)}>{notes[note]}</button>
          ))}
        </div>
      </fieldset>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="primary vote-button" disabled={pending || (!none && !picks.length) || !body || !prediction}>
        {pending ? "Guardando…" : "Enviar mi voto"}
      </button>
    </form>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Cup } from "./cup";
import { Shell } from "./shell";
import { useStageFocus } from "./use-stage-focus";
import { methods, type Method } from "@/lib/tasting";

export function Home() {
  const [creating, setCreating] = useState(false);
  const [method, setMethod] = useState<Method>("filtrado");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const { target: createButton, requestedStage } = useStageFocus<HTMLButtonElement>(creating ? "setup" : "home");

  function cancel() {
    requestedStage.current = "home";
    setError("");
    setMethod("filtrado");
    setCreating(false);
  }

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/rounds", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ origin: fields.get("origin"), method, roasterNotes: fields.get("roasterNotes") }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      router.push("/ronda/" + data.id);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "No se pudo crear la ronda.");
      setPending(false);
    }
  }

  return (
    <Shell>
      <div className="hero">
        <div className="hero-content">
          <h1 className="hero-title">
            <span className="hero-premise">Si todos tomamos el mismo café,</span>{" "}
            <span className="hero-question">¿A todos <em>nos sabe igual?</em></span>
          </h1>
          <p className="intro">Probá el café, elegí qué sentiste y compará tus notas con las de tu mesa.</p>
          {!creating ? (
            <div className="actions">
              <button ref={createButton} className="primary" onClick={() => setCreating(true)}>Crear una ronda <span aria-hidden="true">→</span></button>
              <Link className="secondary" href="/ejemplo">Probar una ronda de ejemplo</Link>
            </div>
          ) : (
            <form className="setup-card" onSubmit={create}>
              <h2>Prepará la cata</h2>
              <label className="input-label">
                Origen del café
                <input name="origin" placeholder="Ej. Apaneca, El Salvador" maxLength={100} required autoFocus />
              </label>
              <fieldset>
                <legend>Método</legend>
                <div className="choices">
                  {(Object.keys(methods) as Method[]).map((value) => (
                    <button key={value} type="button" className="choice" aria-pressed={value === method}
                      onClick={() => setMethod(value)}>{methods[value]}</button>
                  ))}
                </div>
              </fieldset>
              <label className="input-label">
                Notas del tostador <span className="optional">(opcional)</span>
                <textarea name="roasterNotes" placeholder="Ej. Cacao y mandarina" maxLength={240} rows={2} />
              </label>
              {error && <p className="error" role="alert">{error}</p>}
              <div className="setup-actions">
                <button className="primary" disabled={pending}>{pending ? "Creando…" : "Abrir la ronda"}</button>
                <button type="button" className="secondary" disabled={pending} onClick={cancel}>Cancelar</button>
              </div>
            </form>
          )}
        </div>
        <Cup />
      </div>
    </Shell>
  );
}

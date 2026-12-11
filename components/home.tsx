"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { TastingTable } from "./cup";
import { Shell } from "./shell";
import { useStageFocus } from "./use-stage-focus";
import { methods, methodDetailLimit, type Method } from "@/lib/tasting";

export function Home({ initiallyCreating = false }: { initiallyCreating?: boolean }) {
  const [creating, setCreating] = useState(initiallyCreating);
  const [method, setMethod] = useState<Method | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const { target: createButton, requestedStage } = useStageFocus<HTMLButtonElement>(creating ? "setup" : "home");

  function cancel() {
    requestedStage.current = "home";
    setError("");
    setMethod(null);
    setCreating(false);
    if (window.location.search) window.history.replaceState(null, "", "/");
  }

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!method || pending) return;
    const fields = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/rounds", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          origin: fields.get("origin"), method,
          methodDetail: fields.get("methodDetail"), roasterNotes: fields.get("roasterNotes"),
          twoStageReveal: true,
        }),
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
      <section className={creating ? "home setup" : "home home-entry"}>
        {creating && <h1 className="home-title">Prepará la cata.</h1>}
        <TastingTable stage={creating ? "setup" : "home"} />
        {creating ? (
          <form className="setup-form" onSubmit={create}>
            <label className="input-label">
              Café u origen
              <input name="origin" placeholder="Ej. Finca El Carmen, Apaneca" maxLength={100} required autoFocus />
            </label>
            <fieldset>
              <legend>Método de preparación</legend>
              <div className="choices">
                {(Object.keys(methods) as Method[]).map((value) => (
                  <label className="radio-choice" key={value}>
                    <input type="radio" name="method" value={value} checked={value === method} required onChange={() => setMethod(value)} />
                    <span className="choice">{methods[value]}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            {method === "otro" && (
              <label className="input-label">
                ¿Cómo lo preparaste? <span className="hint">(opcional)</span>
                <input name="methodDetail" placeholder="Ej. Prensa francesa" maxLength={methodDetailLimit} />
              </label>
            )}
            <div>
              <label className="input-label">
                Notas de la bolsa <span className="hint">(opcional)</span>
                <textarea name="roasterNotes" placeholder="Ej. Mandarina, jazmín y miel" maxLength={240} rows={2} aria-describedby="notas-bolsa-ayuda" />
              </label>
              <small className="hint field-help" id="notas-bolsa-ayuda">Copiá las notas que indica el tostador. Podés mostrarlas después de revelar los votos.</small>
            </div>
            {error && <p className="error" role="alert">{error}</p>}
            <div className="setup-actions">
              <button type="button" className="text-action" disabled={pending} onClick={cancel}>
                <span className="arrow arrow-back" aria-hidden="true" /> Volver
              </button>
              <button className="primary" disabled={pending}>
                {pending ? "Creando…" : "Abrir la ronda"} <span className="arrow" aria-hidden="true" />
              </button>
            </div>
          </form>
        ) : (
          <div className="home-invitation">
            <h1 className="home-title">¿A todos nos sabe igual?</h1>
            <p>Probá el café y adiviná qué nota elegirá la mesa.</p>
            <div className="home-actions">
              <Link className="primary" href="/ejemplo">Probar una ronda de ejemplo <span className="arrow" aria-hidden="true" /></Link>
              <button ref={createButton} className="text-action underlined" onClick={() => setCreating(true)}>Crear una ronda</button>
            </div>
          </div>
        )}
      </section>
    </Shell>
  );
}

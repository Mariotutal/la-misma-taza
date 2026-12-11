"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { TastingTable } from "./cup";
import { Shell } from "./shell";
import { useStageFocus } from "./use-stage-focus";
import { methods, type Method } from "@/lib/tasting";

export function Home({ initiallyCreating = false }: { initiallyCreating?: boolean }) {
  const [creating, setCreating] = useState(initiallyCreating);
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
    if (window.location.search) window.history.replaceState(null, "", "/");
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
      <section className={creating ? "home setup" : "home"}>
        <h1 className="home-title">{creating ? "Prepará la cata." : <>¿A todos nos <span>sabe igual?</span></>}</h1>
        <TastingTable stage={creating ? "setup" : "home"} />
        {creating ? (
          <form className="setup-form" onSubmit={create}>
            <label className="input-label">
              Origen del café
              <input name="origin" placeholder="Ej. Apaneca, El Salvador" maxLength={100} required autoFocus />
            </label>
            <fieldset>
              <legend>Método</legend>
              <div className="choices">
                {(Object.keys(methods) as Method[]).map((value) => (
                  <label className="radio-choice" key={value}>
                    <input type="radio" name="method" value={value} checked={value === method} onChange={() => setMethod(value)} />
                    <span className="choice">{methods[value]}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="input-label">
              Notas del tostador <span className="hint">(opcional)</span>
              <textarea name="roasterNotes" placeholder="Ej. Cacao y mandarina" maxLength={240} rows={2} />
            </label>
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
          <div className="home-actions">
            <p>Probá el café, votá por lo que sentiste y compará tus notas con las de tu mesa.</p>
            <Link className="primary" href="/ejemplo">Probar una ronda de ejemplo <span className="arrow" aria-hidden="true" /></Link>
            <button ref={createButton} className="text-action underlined" onClick={() => setCreating(true)}>Crear una ronda</button>
          </div>
        )}
      </section>
    </Shell>
  );
}

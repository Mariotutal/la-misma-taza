"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PlaySurface } from "./play-surface";
import { Shell } from "./shell";
import { useStageFocus } from "./use-stage-focus";
import type { Ballot, Round } from "@/lib/tasting";

export function RoundPlay({ id }: { id: string }) {
  const endpoint = "/api/rounds/" + id;
  const [round, setRound] = useState<Round | null>(null);
  const [error, setError] = useState("");
  const [offline, setOffline] = useState(false);
  const [pending, setPending] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showLink, setShowLink] = useState(false);
  const [invite, setInvite] = useState("");
  const [notice, setNotice] = useState("");
  const inFlight = useRef(false);
  const notFound = useRef(false);
  const revealed = useRef(false);
  const sawOpen = useRef(false);
  const closed = round?.phase === "revealed";
  const { target: heading, requestedStage } = useStageFocus(closed ? "result" : round?.hasVoted ? "waiting" : "open");

  const apply = useCallback((next: Round) => {
    if (next.phase === "open" && !revealed.current) sawOpen.current = true;
    if (next.phase === "revealed" && !revealed.current) {
      revealed.current = true;
      if (sawOpen.current && requestedStage.current !== "result") {
        // Transfer focus only if the element being replaced already had it.
        requestedStage.current = heading.current && document.activeElement === heading.current ? "result" : null;
        setNotice("La cata fue revelada. Los resultados ya están disponibles.");
      }
    }
    setRound((previous) => {
      if (previous?.phase === "revealed") return previous;
      if (previous && next.phase === "open") {
        return { ...next, hasVoted: previous.hasVoted || next.hasVoted, voteCount: Math.max(previous.voteCount, next.voteCount) };
      }
      return next;
    });
  }, [heading, requestedStage]);

  const poll = useCallback(async () => {
    if (inFlight.current || revealed.current || notFound.current) return;
    inFlight.current = true;
    try {
      const response = await fetch(endpoint, { cache: "no-store" });
      if (response.status === 404) {
        notFound.current = true;
        setError("Esta ronda no existe.");
      } else if (response.ok) {
        apply(await response.json());
        setOffline(false);
      } else {
        setOffline(true);
      }
    } catch {
      setOffline(true);
    } finally {
      inFlight.current = false;
    }
  }, [apply, endpoint]);

  useEffect(() => {
    if (closed) return;
    const online = () => { void poll(); };
    const visible = () => { if (document.visibilityState === "visible") online(); };
    online();
    const timer = window.setInterval(visible, 2000);
    window.addEventListener("online", online);
    document.addEventListener("visibilitychange", visible);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("online", online);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [closed, poll]);

  async function act(operation: "votes" | "reveal", ballot?: Ballot) {
    requestedStage.current = operation === "reveal" ? "result" : "waiting";
    setPending(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(endpoint + "/" + operation, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(ballot ?? {}),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      if (operation === "reveal") apply(data);
      else if (!revealed.current) {
        setRound((previous) => previous?.phase === "open" ? { ...previous, hasVoted: true } : previous);
        setNotice("Tu voto quedó guardado.");
      }
    } catch (problem) {
      requestedStage.current = null;
      const message = problem instanceof Error ? problem.message : "No se pudo guardar. Volvé a intentar.";
      setError(message);
      if (revealed.current) setNotice(message);
      void poll();
    } finally {
      setPending(false);
    }
  }

  async function copy() {
    const url = window.location.origin + "/ronda/" + id;
    setInvite(url);
    setNotice("");
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setNotice("Enlace de invitación copiado.");
    } catch {
      setShowLink(true);
      setNotice("El enlace de invitación está disponible para copiarlo manualmente.");
    }
  }

  return (
    <Shell>
      <p className="sr-only" role="status" aria-atomic="true">{notice}</p>
      {offline && round && <p className="connection content-width" role="status">Conexión interrumpida. Reintentando…</p>}
      <PlaySurface heading={heading} voteCount={round?.voteCount}
        result={round?.phase === "revealed" ? round.result : undefined}
        play={round?.phase === "open" && !round.isHost && !round.hasVoted ? {
          onVote: (ballot) => act("votes", ballot), pending, error,
        } : undefined}
        waiting={!round ? (
          <header className="waiting-head content-width" aria-live="polite">
            <h1>{error || (offline ? "Reconectando con la mesa…" : "Abriendo la ronda…")}</h1>
          </header>
        ) : (
          <header className="waiting-head content-width">
            <h1 ref={heading} tabIndex={-1}>{round.isHost ? "La mesa está abierta." : "Esperando la revelación."}</h1>
            <p role="status" className="vote-count">{round.voteCount} {round.voteCount === 1 ? "voto recibido" : "votos recibidos"}</p>
            {round.isHost ? (
              <>
                <div className="waiting-actions">
                  <button className="secondary" onClick={copy}>{copied ? "Enlace copiado" : "Copiar enlace"}</button>
                  <button className="primary" disabled={!round.voteCount || pending} onClick={() => act("reveal")}>
                    {pending ? "Revelando…" : "Revelar"} <span className="arrow" aria-hidden="true" />
                  </button>
                </div>
                {showLink && <input className="share-link" aria-label="Enlace de invitación" value={invite} readOnly
                  onFocus={(event) => event.target.select()} />}
                {error && <p className="error" role="alert">{error}</p>}
              </>
            ) : <p className="hint">El resultado va a aparecer acá cuando el anfitrión revele la taza.</p>}
          </header>
        )}
      />
    </Shell>
  );
}

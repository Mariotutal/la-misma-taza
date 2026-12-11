"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { PlaySurface } from "./play-surface";
import { Shell } from "./shell";
import { useStageFocus } from "./use-stage-focus";
import type { BagState, Ballot, Round } from "@/lib/tasting";

type RoundOperation = "votes" | "reveal" | "reveal-bag";
type RoundError = { operation: RoundOperation | "load"; message: string };
type SyncPhase = "loading" | "open" | "bag" | "done";

export function RoundPlay({ id }: { id: string }) {
  const endpoint = "/api/rounds/" + id;
  const sharePath = "/ronda/" + id;
  const [round, setRound] = useState<Round | null>(null);
  const [error, setError] = useState<RoundError | null>(null);
  const [offline, setOffline] = useState(false);
  const [pending, setPending] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showLink, setShowLink] = useState(false);
  const [invite, setInvite] = useState("");
  const [notice, setNotice] = useState("");
  const inFlight = useRef(false);
  const notFound = useRef(false);
  const phase = useRef<SyncPhase>("loading");
  const closed = round?.phase === "revealed";
  const pollComplete = round?.phase === "revealed" && round.bagStatus !== "hidden";
  const { target: heading, requestedStage } = useStageFocus(closed ? "result" : round?.hasVoted ? "waiting" : "open");

  useEffect(() => {
    setInvite(new URL(sharePath, window.location.origin).href);
  }, [sharePath]);

  const applyRound = useCallback((next: Round) => {
    // Once votes are visible, only a bag update may change the result.
    if (phase.current === "bag" || phase.current === "done") return;
    if (next.phase === "revealed") {
      if (phase.current === "open" && requestedStage.current !== "result") {
        // Transfer focus only if the element being replaced already had it.
        requestedStage.current = heading.current && document.activeElement === heading.current ? "result" : null;
        setNotice("Los votos ya están disponibles.");
      }
      phase.current = next.bagStatus === "hidden" ? "bag" : "done";
      setError((current) => current?.operation === "reveal" ? null : current);
      setRound(next);
      return;
    }
    phase.current = "open";
    if (next.hasVoted) setError((current) => current?.operation === "votes" ? null : current);
    setRound((previous) => previous?.phase === "open" ? {
      ...next, hasVoted: previous.hasVoted || next.hasVoted, voteCount: Math.max(previous.voteCount, next.voteCount),
    } : next);
  }, [heading, requestedStage]);

  const applyBag = useCallback((next: BagState) => {
    if (phase.current !== "bag" || next.bagStatus !== "revealed") return;
    phase.current = "done";
    setRound((previous) => previous?.phase === "revealed" ? {
      ...previous,
      bagStatus: "revealed",
      result: { ...previous.result, coffee: { ...previous.result.coffee, roasterNotes: next.roasterNotes } },
    } : previous);
    setError((current) => current?.operation === "reveal-bag" ? null : current);
    setNotice("Las notas de la bolsa ya están disponibles.");
  }, []);

  const poll = useCallback(async () => {
    if (inFlight.current || phase.current === "done" || notFound.current) return;
    inFlight.current = true;
    const waitingForBag = phase.current === "bag";
    try {
      const response = await fetch(endpoint + (waitingForBag ? "?view=bag" : ""), { cache: "no-store" });
      if (response.status === 404) {
        notFound.current = true;
        setOffline(false);
        setError({ operation: "load", message: "Esta ronda no existe." });
      } else if (response.ok) {
        const data = await response.json();
        if (waitingForBag) applyBag(data);
        else applyRound(data);
        setOffline(false);
      } else {
        setOffline(true);
      }
    } catch {
      setOffline(true);
    } finally {
      inFlight.current = false;
    }
  }, [applyBag, applyRound, endpoint]);

  useEffect(() => {
    if (pollComplete) return;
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
  }, [pollComplete, poll]);

  async function act(operation: RoundOperation, ballot?: Ballot) {
    if (operation !== "reveal-bag") requestedStage.current = operation === "reveal" ? "result" : "waiting";
    setPending(true);
    setError(null);
    setNotice("");
    try {
      const response = await fetch(endpoint + "/" + operation, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(ballot ?? {}),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setOffline(false);
      if (operation === "reveal-bag") applyBag(data);
      else if (operation === "reveal") applyRound(data);
      else if (phase.current === "open") {
        setRound((previous) => previous?.phase === "open" ? { ...previous, hasVoted: true } : previous);
        setNotice("Tu voto quedó guardado.");
      }
    } catch (problem) {
      const votesVisible = phase.current === "bag" || phase.current === "done";
      if ((operation === "reveal" && votesVisible) || (operation === "reveal-bag" && phase.current === "done")) return;
      if (operation !== "reveal-bag") requestedStage.current = null;
      const message = problem instanceof Error ? problem.message : "No se pudo guardar. Volvé a intentar.";
      setError({ operation, message });
      if (votesVisible && operation === "votes") setNotice(message);
      void poll();
    } finally {
      setPending(false);
    }
  }

  async function copy() {
    setNotice("");
    try {
      await navigator.clipboard.writeText(invite);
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
      {offline && round && !pollComplete && <p className="connection content-width" role="status">Conexión interrumpida. Reintentando…</p>}
      {round && error?.operation === "load" && <p className="connection content-width" role="alert">{error.message}</p>}
      <PlaySurface heading={heading} voteCount={round?.voteCount} sharePath={sharePath}
        result={round?.phase === "revealed" ? round.result : undefined}
        bagStatus={round?.phase === "revealed" ? round.bagStatus : "none"}
        bagAction={round?.phase === "revealed" && round.isHost ? {
          onReveal: () => act("reveal-bag"), pending, error: error?.operation === "reveal-bag" ? error.message : undefined,
        } : undefined}
        play={round?.phase === "open" && !round.isHost && !round.hasVoted ? {
          onVote: (ballot) => act("votes", ballot), pending, error: error?.operation === "votes" ? error.message : undefined,
        } : undefined}
        waiting={!round ? (
          <header className="waiting-head content-width" aria-live="polite">
            <h1>{error?.message || (offline ? "Reconectando con la mesa…" : "Abriendo la ronda…")}</h1>
          </header>
        ) : (
          <header className="waiting-head content-width">
            <h1 ref={heading} tabIndex={-1}>{round.isHost ? "La mesa está abierta." : "Esperando la revelación."}</h1>
            <p role="status" className="vote-count">{round.voteCount} {round.voteCount === 1 ? "voto recibido" : "votos recibidos"}</p>
            {round.isHost ? (
              <>
                {invite && (
                  <figure className="invite-qr">
                    <QRCodeSVG value={invite} size={136} marginSize={4} aria-hidden="true" focusable="false" />
                    <figcaption>Escaneá el código para entrar a la ronda.</figcaption>
                  </figure>
                )}
                <div className="waiting-actions">
                  <button className="secondary" disabled={!invite} onClick={copy}>{copied ? "Enlace copiado" : "Copiar enlace"}</button>
                  <button className="primary" disabled={!round.voteCount || pending} onClick={() => act("reveal")}>
                    {pending ? "Revelando…" : "Revelar votos"} <span className="arrow" aria-hidden="true" />
                  </button>
                </div>
                {showLink && <input className="share-link" aria-label="Enlace de invitación" value={invite} readOnly
                  onFocus={(event) => event.target.select()} />}
                {error?.operation === "reveal" && <p className="error" role="alert">{error.message}</p>}
              </>
            ) : <p className="hint">El recuento va a aparecer acá cuando el anfitrión revele los votos.</p>}
          </header>
        )}
      />
    </Shell>
  );
}

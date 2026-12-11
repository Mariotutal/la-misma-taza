"use client";

import { useEffect, useState } from "react";
import { renderResultCard, type ResultCard } from "@/lib/result-card";
import { leadingFlavors, notes, type BagStatus, type Result } from "@/lib/tasting";

const filename = "taza-a-resultado.png";

function SharePreview({ card, path }: { card: ResultCard; path: string }) {
  const { headline, detail, coffee, bagNotes, footer } = card;
  const cardKey = JSON.stringify(card);
  const [prepared, setPrepared] = useState<{ key: string; url: string; file: File; canShare: boolean }>();
  const [problem, setProblem] = useState<{ key: string; message: string }>();
  const preview = prepared?.key === cardKey ? prepared : undefined;
  const error = problem?.key === cardKey ? problem.message : undefined;

  useEffect(() => {
    let active = true;
    let objectUrl: string | undefined;
    void renderResultCard({ headline, detail, coffee, bagNotes, footer }).then((blob) => {
      if (!active) return;
      const file = new File([blob], filename, { type: blob.type });
      objectUrl = URL.createObjectURL(blob);
      const canShare = typeof navigator.share === "function" && navigator.canShare?.({ files: [file] }) === true;
      setPrepared({ key: cardKey, url: objectUrl, file, canShare });
    }).catch(() => {
      if (active) setProblem({ key: cardKey, message: "No se pudo preparar la imagen. Podés compartir el texto por WhatsApp." });
    });
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [cardKey, headline, detail, coffee, bagNotes, footer]);

  const roundUrl = new URL(path, window.location.origin).href;
  const lines = ["Taza A", footer, coffee, headline, detail, bagNotes && `En la bolsa decía ${bagNotes}`].filter(Boolean);
  const whatsapp = new URL("https://wa.me/");
  whatsapp.searchParams.set("text", [...lines, roundUrl].join("\n"));

  async function shareImage() {
    if (!preview?.canShare) return;
    setProblem(undefined);
    try {
      await navigator.share({ files: [preview.file] });
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === "AbortError") return;
      setProblem({ key: cardKey, message: "No se pudo abrir el menú de compartir. Podés descargar la imagen y adjuntarla en WhatsApp." });
    }
  }

  return (
    <div className="result-share-panel">
      {preview ? (
        // The preview and the download use the same locally generated PNG.
        // eslint-disable-next-line @next/next/no-img-element
        <img className="result-card-preview" src={preview.url} alt={lines.join(". ")} />
      ) : !error && <p className="hint" role="status">Preparando la tarjeta…</p>}
      <div className="result-share-controls">
        <div className="result-share-actions">
          {prepared?.canShare && <button className="primary" type="button" aria-disabled={!preview} onClick={shareImage}>Compartir imagen</button>}
          <a className={prepared?.canShare ? "secondary" : "primary"} href={whatsapp.href} target="_blank" rel="noopener noreferrer">Abrir WhatsApp con texto</a>
          {prepared && <a className="text-action underlined" href={preview?.url} download={filename} role="link" tabIndex={0} aria-disabled={!preview}>Descargar imagen</a>}
        </div>
        {preview && <p className="hint">{preview.canShare
          ? "Elegí WhatsApp en el menú de compartir."
          : "Para mandar la tarjeta como imagen, descargala y adjuntala en WhatsApp."}</p>}
        {error && <p className="error" role="alert">{error}</p>}
      </div>
    </div>
  );
}

export function ResultShare({ result, bagStatus, path, simulated = 0 }: {
  result: Result; bagStatus: BagStatus; path: string; simulated?: number;
}) {
  const [open, setOpen] = useState(false);
  const total = result.ballots.length;
  const leaders = leadingFlavors(result.flavors);
  const top = leaders[0];
  const winner = new Intl.ListFormat("es").format(leaders.map(({ note }) => notes[note]));
  const card: ResultCard = {
    headline: leaders.length > 1 ? `Empate entre ${winner}` : top
      ? `${top.count} de ${total} ${top.count === 1 ? "marcó" : "marcaron"} ${winner}`
      : "Nadie marcó una ficha",
    detail: leaders.length > 1 ? `${top.count} de ${total} por ficha` : !top
      ? `${total} ${total === 1 ? "persona votó" : "personas votaron"}` : "",
    coffee: result.coffee.origin,
    bagNotes: bagStatus === "revealed" ? result.coffee.roasterNotes ?? "" : "",
    footer: simulated ? `Ronda de ejemplo · ${simulated} votos simulados` : "¿A todos nos sabe igual?",
  };

  return (
    <details className="result-share" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary className="secondary">Compartir por WhatsApp</summary>
      {open && <SharePreview card={card} path={path} />}
    </details>
  );
}

import type { Result } from "@/lib/tasting";

export function Cup({ result }: { result?: Result }) {
  return (
    <figure className={"cup-stage " + (result?.coffee.method ?? "")}>
      <div className="stage-grid" aria-hidden="true" />
      <div className="cup-illustration" aria-hidden="true">
        <div className="saucer" />
        <div className="handle" />
        <div className="cup-body" />
        <div className="cup-rim"><div className="cup-liquid" /></div>
      </div>
      <figcaption><span>Taza A</span><span>{result ? "Cata revelada" : "Cata a ciegas"}</span></figcaption>
    </figure>
  );
}

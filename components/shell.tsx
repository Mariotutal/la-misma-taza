import Link from "next/link";

export function Shell({ children, example = false }: { children: React.ReactNode; example?: boolean }) {
  return (
    <div className="shell">
      <header className="site-header">
        <Link href="/" className="brand" aria-label="Taza A, inicio">
          <span className="brand-icon" aria-hidden="true" />
          <span>Taza A</span>
        </Link>
        <span className="site-label">{example ? "Ronda de ejemplo" : "Cata a ciegas"}</span>
      </header>
      <main id="contenido">{children}</main>
    </div>
  );
}

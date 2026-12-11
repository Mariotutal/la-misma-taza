import Link from "next/link";

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="shell">
      <header className="site-header">
        <Link href="/" className="brand" aria-label="Taza A, inicio">
          <span className="brand-icon" aria-hidden="true" />
          <span>Taza A</span>
        </Link>
        <p className="site-label">Cata a ciegas <span aria-hidden="true">/</span> El Salvador</p>
      </header>
      <main id="contenido">{children}</main>
    </div>
  );
}

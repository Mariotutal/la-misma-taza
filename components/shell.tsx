import Link from "next/link";

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="shell">
      <header className="site-header">
        <Link href="/" className="brand" aria-label="Taza A, inicio">
          <span className="brand-icon" aria-hidden="true">≈</span>
          <span>Taza A<span className="brand-period">.</span></span>
        </Link>
      </header>
      <main id="contenido">{children}</main>
      <footer className="site-footer"><span>Taza A</span><span>Cata a ciegas · El Salvador</span></footer>
    </div>
  );
}

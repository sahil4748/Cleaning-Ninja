import type { ReactNode } from "react";
import Link from "next/link";
import { Arrow, Brand } from "./Primitives";
import "./legal.css";

export default function LegalPage({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <div className="rn-legal-page">
      <a className="rn-legal-skip" href="#rn-legal-content">
        Skip to content
      </a>
      <header className="rn-legal-header">
        <Link
          className="rn-legal-brand"
          href="/"
          aria-label="Gleamio Carpet Cleaning home"
        >
          <Brand />
        </Link>
        <Link className="rn-legal-back" href="/">
          Back to home <Arrow />
        </Link>
        <Link className="rn-legal-quote" href="/#quote">
          Get a quote <Arrow />
        </Link>
      </header>
      <main id="rn-legal-content" className="rn-legal-main">
        <div className="rn-legal-intro">
          <h1>{title}</h1>
          <p>{intro}</p>
        </div>
        <article className="rn-legal-article">{children}</article>
        <nav className="rn-legal-navigation" aria-label="Legal pages">
          <Link href="/legal/privacy">
            Privacy policy <Arrow />
          </Link>
          <Link href="/legal/terms">
            Terms &amp; offer conditions <Arrow />
          </Link>
        </nav>
      </main>
      <footer className="rn-legal-footer">
        <Link
          className="rn-legal-brand"
          href="/"
          aria-label="Gleamio Carpet Cleaning home"
        >
          <Brand tone="dark" />
        </Link>
        <a href="mailto:contact@cleaningninja.co">contact@cleaningninja.co</a>
        <span>Room to breathe.</span>
      </footer>
    </div>
  );
}

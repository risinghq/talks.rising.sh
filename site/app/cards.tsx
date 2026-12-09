import Link from "next/link";
import type { ReactNode } from "react";

// A 16:9 cover drawn like a title slide. `palette` is a class that sets the deck
// color variables: a theme from themes.ts or a talk's own palette.
export function Cover({ palette, tag, title, dark }: { palette: string; tag: string; title: string; dark?: boolean }) {
  return (
    <div className={`cover ${palette}${dark ? " dark" : ""}`} aria-hidden>
      <div className="cover-slide">
        <span className="cover-tag">
          <i />
          {tag}
        </span>
        <b className="cover-title">{title}</b>
        <span className="cover-bar" />
      </div>
    </div>
  );
}

type CardProps = { href: string; palette: string; tag: string; name: string; summary: string; external?: boolean };

export function Card({ href, palette, tag, name, summary, external }: CardProps) {
  const body: ReactNode = (
    <>
      <Cover palette={palette} tag={tag} title={name} />
      <span className="card-text">
        <b>{name}</b>
        <span>{summary}</span>
      </span>
      <small className="card-foot">{external ? "Sitio externo ↗" : "Abrir →"}</small>
    </>
  );
  return (
    <li>
      {external ? (
        <a className="card" href={href} target="_blank" rel="noreferrer">
          {body}
        </a>
      ) : (
        <Link className="card" href={href}>
          {body}
        </Link>
      )}
    </li>
  );
}

export function Header({ section }: { section?: { href: string; name: string } }) {
  return (
    <header className="index-head">
      <a href="https://rising.sh" className="lockup">
        <img src="/brand/rising-sh-light.svg" alt="rising.sh" width={98} height={24} />
      </a>
      <span className="crumbs">
        <span>/</span>
        <Link href="/">charlas</Link>
        {section && (
          <>
            <span>/</span>
            <Link href={section.href}>{section.name}</Link>
          </>
        )}
      </span>
      <nav>
        <Link href="/temas/">Temas</Link>
        <a href="https://github.com/risinghq/talks.rising.sh">GitHub</a>
      </nav>
    </header>
  );
}

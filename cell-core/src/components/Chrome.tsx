import type { CSSProperties } from "react";
import { CONTENT } from "../content";

// Persistent top chrome: brand + nav stay through the hero → work/play/about transition.
const d = (n: number) => ({ "--d": n }) as CSSProperties;

type Page = "hero" | "work" | "play" | "about";

type Props = {
  page: Page;
  onHome: () => void;
  onPlay: () => void;
  onWork: () => void;
  onAbout: () => void;
};

function isActive(page: Page, href: string) {
  if (href === "#work") return page === "work";
  if (href === "#play") return page === "play";
  if (href === "#about") return page === "about";
  return false;
}

export function Chrome({ page, onHome, onPlay, onWork, onAbout }: Props) {
  return (
    <header className="chrome">
      <button type="button" className="brand rise" style={d(0)} onClick={onHome} aria-label={`${CONTENT.brand} — home`}>
        {CONTENT.brand}
      </button>
      <nav className="nav rise" style={d(0)} aria-label="Primary">
        <ul>
          {CONTENT.nav.map((l) => {
            const go =
              l.href === "#work" ? onWork :
              l.href === "#play" ? onPlay :
              onAbout;
            const active = isActive(page, l.href);
            return (
              <li key={l.href}>
                <a
                  href={l.href}
                  className={active ? "is-active" : undefined}
                  aria-current={active ? "page" : undefined}
                  onClick={(e) => { e.preventDefault(); go(); }}
                >
                  {l.label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}

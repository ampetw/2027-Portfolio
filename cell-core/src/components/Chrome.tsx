import type { CSSProperties } from "react";
import { CONTENT } from "../content";

// Persistent top chrome: brand + nav stay through the hero → work/about transition.
const d = (n: number) => ({ "--d": n }) as CSSProperties;

type Props = {
  page: "hero" | "work" | "about";
  onHome: () => void;
  onPlay: () => void;
  onWork: () => void;
  onAbout: () => void;
};

export function Chrome({ page, onHome, onPlay, onWork, onAbout }: Props) {
  return (
    <header className="chrome">
      <div className="chrome-start">
        <button type="button" className="brand rise" style={d(0)} onClick={onHome} aria-label={`${CONTENT.brand} — home`}>
          {CONTENT.brand}
        </button>
      </div>
      <div className="chrome-mid" aria-hidden={page !== "work"}>
        {page === "work" && <p className="page-title">Works</p>}
      </div>
      <nav className="chrome-end nav rise" style={d(0)} aria-label="Primary">
        <ul>
          {CONTENT.nav.map((l) => {
            const go =
              l.href === "#work" ? onWork :
              l.href === "#play" ? onPlay :
              onAbout;
            return (
              <li key={l.href}>
                <a href={l.href} onClick={(e) => { e.preventDefault(); go(); }}>{l.label}</a>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}

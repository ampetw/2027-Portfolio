import type { CSSProperties } from "react";
import { CONTENT } from "../content";

// Persistent top chrome: brand + nav stay through the hero → work transition.
const d = (n: number) => ({ "--d": n }) as CSSProperties;

type Props = {
  onHome: () => void;
  onPlay: () => void;
  onWork: () => void;
};

export function Chrome({ onHome, onPlay, onWork }: Props) {
  return (
    <header className="chrome">
      <button type="button" className="brand rise" style={d(0)} onClick={onHome} aria-label={`${CONTENT.brand} — home`}>
        {CONTENT.brand}
      </button>
      <nav className="nav rise" style={d(0)} aria-label="Primary">
        <ul>
          {CONTENT.nav.map((l) => (
            <li key={l.href}>
              {l.href === "#work" ? (
                <a href={l.href} onClick={(e) => { e.preventDefault(); onWork(); }}>{l.label}</a>
              ) : l.href === "#play" ? (
                <a href={l.href} onClick={(e) => { e.preventDefault(); onPlay(); }}>{l.label}</a>
              ) : (
                <a href={l.href}>{l.label}</a>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

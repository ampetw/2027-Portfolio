import type { CSSProperties } from "react";
import { CONTENT } from "../content";
import { Tools } from "./Tools";

// Hero type + tools over the WebGL stage. Exits on “Explore my work” (brand/nav stay in Chrome).
const d = (n: number) => ({ "--d": n }) as CSSProperties;

type Props = {
  leaving: boolean;
  onExplore: () => void;
};

export function Hero({ leaving, onExplore }: Props) {
  const c = CONTENT;
  return (
    <main className={`hero${leaving ? " leaving" : ""}`}>
      <h1 className="hero-exit">
        <span className="l1 rise" style={d(1)}>{c.title.line1}</span>
        <span className="l2 rise" style={d(2)}>{c.title.line2}</span>
      </h1>

      <div className="info rise hero-exit" style={d(3)}>
        <div className="copy">
          <p>{c.copy}</p>
          <button className="cta" type="button" onClick={onExplore}>
            {c.cta.label}
            <svg viewBox="0 0 9 11" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M0.351562 2.55172H8.03156V10M8.03156 2.55172L0.351562 10M0.351562 0.5H8.35156" stroke="currentColor" /></svg>
            <span className="rule" />
          </button>
        </div>
      </div>

      <div className="hero-exit">
        <Tools />
      </div>
    </main>
  );
}

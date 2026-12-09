import type { CSSProperties } from "react";
import { CONTENT } from "../content";

// The two round controls on the right: hold for the colour burst, click for the next formation. The engine
// (src/engine/hero.ts) finds them by id.
export function Tools() {
  const { burst, formation } = CONTENT.tools;
  return (
    <div className="tools rise" style={{ "--d": 7 } as CSSProperties}>
      <button className="tool space" id="burstBtn" type="button" aria-label={burst.aria}>
        <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" aria-hidden="true">
          <circle cx="9" cy="9" r="2.1" fill="currentColor" stroke="none" />
          <path d="M9 1.6v2.6M9 13.8v2.6M1.6 9h2.6M13.8 9h2.6M3.8 3.8l1.8 1.8M12.4 12.4l1.8 1.8M14.2 3.8l-1.8 1.8M5.6 12.4l-1.8 1.8" />
        </svg>
        <span className="tip">
          <span className="key-only">{burst.key[0]}<kbd>{burst.key[1]}</kbd>{burst.key[2]}</span>
          <span className="touch-only">{burst.touch}</span>
        </span>
      </button>
      <button className="tool" id="change" type="button" aria-label={formation.aria}>
        <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 9C7.6 7 6.3 6 4.9 6a3 3 0 0 0 0 6C6.3 12 7.6 11 9 9Zm0 0c1.4 2 2.7 3 4.1 3a3 3 0 0 0 0-6C11.7 6 10.4 7 9 9Z" />
        </svg>
        <span className="tip">{formation.label} <kbd className="key-only">{formation.key}</kbd></span>
      </button>
    </div>
  );
}

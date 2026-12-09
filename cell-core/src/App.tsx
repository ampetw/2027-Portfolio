import { useCallback, useEffect, useRef, useState } from "react";
import { About } from "./components/About";
import { Chrome } from "./components/Chrome";
import { Hero } from "./components/Hero";
import { Play } from "./components/Play";
import { Work } from "./components/Work";
import { startHero } from "./engine/hero";

const LEAVE_MS = 900;

type Page = "hero" | "work" | "play" | "about";

// WebGL stage stays mounted: leave scatters the shape spheres, then ambient sparkles keep running behind gallery pages.
export default function App() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [page, setPage] = useState<Page>("hero");
  const [leaving, setLeaving] = useState(false);
  const [sceneKey, setSceneKey] = useState(0);

  useEffect(() => {
    if (!canvas.current) return;
    return startHero(canvas.current);
  }, [sceneKey]);

  useEffect(() => {
    document.body.classList.toggle("work", page === "work" || page === "play");
    document.body.classList.toggle("about", page === "about");
    document.body.classList.toggle("leaving", leaving);
  }, [page, leaving]);

  const goHome = useCallback(() => {
    setLeaving(false);
    setPage("hero");
    setSceneKey((k) => k + 1);
  }, []);

  const leaveTo = useCallback((next: Exclude<Page, "hero">) => {
    setLeaving(true);
    window.__hero?.leave();
    window.setTimeout(() => {
      window.__hero?.ambient(true);
      setPage(next);
      setLeaving(false);
    }, LEAVE_MS);
  }, []);

  const goTo = useCallback((next: Exclude<Page, "hero">) => {
    if (leaving || page === next) return;
    if (page === "hero") {
      leaveTo(next);
      return;
    }
    setPage(next);
  }, [leaving, page, leaveTo]);

  return (
    <>
      <canvas id="stage" ref={canvas} aria-hidden="true" />
      <Chrome
        page={page}
        onHome={goHome}
        onPlay={() => goTo("play")}
        onWork={() => goTo("work")}
        onAbout={() => goTo("about")}
      />
      {page === "hero" && <Hero leaving={leaving} onExplore={() => goTo("work")} />}
      {page === "work" && <Work />}
      {page === "play" && <Play />}
      {page === "about" && <About />}
    </>
  );
}

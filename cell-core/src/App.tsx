import { useCallback, useEffect, useRef, useState } from "react";
import { About } from "./components/About";
import { Chrome } from "./components/Chrome";
import { Hero } from "./components/Hero";
import { Work } from "./components/Work";
import { startHero } from "./engine/hero";

const LEAVE_MS = 900;

type Page = "hero" | "work" | "about";

// WebGL stage stays mounted: leave scatters the shape spheres, then ambient sparkles keep running behind work/about.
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
    document.body.classList.toggle("work", page === "work");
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

  const goWork = useCallback(() => {
    if (leaving || page === "work") return;
    if (page === "about") {
      setPage("work");
      return;
    }
    leaveTo("work");
  }, [leaving, page, leaveTo]);

  const goAbout = useCallback(() => {
    if (leaving || page === "about") return;
    if (page === "work") {
      setPage("about");
      return;
    }
    leaveTo("about");
  }, [leaving, page, leaveTo]);

  return (
    <>
      <canvas id="stage" ref={canvas} aria-hidden="true" />
      <Chrome page={page} onHome={goHome} onPlay={goHome} onWork={goWork} onAbout={goAbout} />
      {page === "hero" && <Hero leaving={leaving} onExplore={goWork} />}
      {page === "work" && <Work />}
      {page === "about" && <About />}
    </>
  );
}

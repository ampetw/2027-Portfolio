import { useCallback, useEffect, useRef, useState } from "react";
import { Chrome } from "./components/Chrome";
import { Hero } from "./components/Hero";
import { Work } from "./components/Work";
import { startHero } from "./engine/hero";

const LEAVE_MS = 900;

// WebGL stage stays mounted: leave scatters the shape spheres, then ambient sparkles keep running behind work.
export default function App() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [page, setPage] = useState<"hero" | "work">("hero");
  const [leaving, setLeaving] = useState(false);
  const [sceneKey, setSceneKey] = useState(0);

  useEffect(() => {
    if (!canvas.current) return;
    return startHero(canvas.current);
  }, [sceneKey]);

  useEffect(() => {
    document.body.classList.toggle("work", page === "work");
    document.body.classList.toggle("leaving", leaving);
  }, [page, leaving]);

  const goHome = useCallback(() => {
    setLeaving(false);
    setPage("hero");
    setSceneKey((k) => k + 1);
  }, []);

  const goWork = useCallback(() => {
    if (leaving || page === "work") return;
    setLeaving(true);
    window.__hero?.leave();
    window.setTimeout(() => {
      window.__hero?.ambient(true);
      setPage("work");
      setLeaving(false);
    }, LEAVE_MS);
  }, [leaving, page]);

  return (
    <>
      <canvas id="stage" ref={canvas} aria-hidden="true" />
      <Chrome onHome={goHome} onPlay={goHome} onWork={goWork} />
      {page === "hero" && <Hero leaving={leaving} onExplore={goWork} />}
      {page === "work" && <Work />}
    </>
  );
}

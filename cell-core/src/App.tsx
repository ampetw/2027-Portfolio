import { useCallback, useEffect, useRef, useState } from "react";
import { About } from "./components/About";
import { Chrome } from "./components/Chrome";
import { Hero } from "./components/Hero";
import { Play } from "./components/Play";
import { Project } from "./components/Project";
import { Work } from "./components/Work";
import { getProject } from "./projects";
import { startHero } from "./engine/hero";

const LEAVE_MS = 900;

type Page = "hero" | "work" | "play" | "about" | "project";

// WebGL stage stays mounted: leave scatters the shape spheres, then ambient sparkles keep running behind gallery pages.
export default function App() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [page, setPage] = useState<Page>("hero");
  const [projectId, setProjectId] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [sceneKey, setSceneKey] = useState(0);

  useEffect(() => {
    if (!canvas.current) return;
    return startHero(canvas.current);
  }, [sceneKey]);

  useEffect(() => {
    const scrollable = page === "work" || page === "play" || page === "project";
    document.body.classList.toggle("work", scrollable);
    document.body.classList.toggle("about", page === "about");
    document.body.classList.toggle("leaving", leaving);
  }, [page, leaving]);

  // Non-home pages: no heart/flower spheres — only background sparkles keep moving.
  useEffect(() => {
    if (page === "hero" || leaving) return;
    window.__hero?.ambient(true);
  }, [page, leaving]);

  const goHome = useCallback(() => {
    setLeaving(false);
    setProjectId(null);
    setPage("hero");
    setSceneKey((k) => k + 1);
  }, []);

  const leaveTo = useCallback((next: Exclude<Page, "hero" | "project">) => {
    setLeaving(true);
    window.__hero?.leave();
    window.setTimeout(() => {
      window.__hero?.ambient(true);
      setProjectId(null);
      setPage(next);
      setLeaving(false);
    }, LEAVE_MS);
  }, []);

  const goTo = useCallback((next: Exclude<Page, "hero" | "project">) => {
    if (leaving || (page === next && !projectId)) return;
    if (page === "hero") {
      leaveTo(next);
      return;
    }
    setProjectId(null);
    setPage(next);
  }, [leaving, page, projectId, leaveTo]);

  const openProject = useCallback((id: string) => {
    if (leaving || !getProject(id)) return;
    setProjectId(id);
    setPage("project");
    window.scrollTo(0, 0);
  }, [leaving]);

  return (
    <>
      <canvas id="stage" ref={canvas} aria-hidden="true" />
      <Chrome
        page={page === "project" ? "work" : page}
        onHome={goHome}
        onPlay={() => goTo("play")}
        onWork={() => goTo("work")}
        onAbout={() => goTo("about")}
      />
      {page === "hero" && <Hero leaving={leaving} onExplore={() => goTo("work")} />}
      {page === "work" && <Work onOpenProject={openProject} />}
      {page === "play" && <Play />}
      {page === "about" && <About />}
      {page === "project" && projectId && (
        <Project key={projectId} id={projectId} onNext={openProject} />
      )}
    </>
  );
}

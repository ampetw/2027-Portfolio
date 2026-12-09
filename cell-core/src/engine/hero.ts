import { buildParticles } from "./particles";
import { createRenderer } from "./renderer";
import { createSim, type Input } from "./sim";
import { makeRng } from "./math";

// Starts the hero on the rendered page: the input (hover, hold Space or press and hold for the colour burst, F for the
// next formation, P to pause), the frame loop with its adaptive resolution, and two hooks for scripts:
//   window.__hero   burst(on), next(), warp(seconds), stats()
//   window.__render(t)   draws the frame at t seconds after load, frame-exact (fixed 60 fps steps from a fresh start;
//                        stepping forward continues, stepping back replays). The first call stops the live loop.
// Returns a cleanup function.

declare global {
  interface Window {
    __hero?: {
      burst: (on: boolean) => void;
      next: () => void;
      leave: () => void;
      ambient: (on: boolean) => void;
      warp: (sec: number) => void;
      stats: () => Record<string, number | string>;
    };
    __render?: (t: number) => void;
  }
}

export function startHero(canvas: HTMLCanvasElement): () => void {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const timeScale = reduced ? 0.35 : 1;
  const input: Input = { ptr: { x: 0, y: 0, sx: 0, sy: 0, active: 0, inside: false, strength: 0 }, holdKey: false, holdPtr: false };

  // the world: one seeded sequence draws the spheres first, then the particles (a replay rebuilds both)
  let rnd = makeRng();
  let sim = createSim(rnd, reduced, input);
  const parts = buildParticles(rnd);
  const renderer = createRenderer(canvas, sim.N, parts.data, parts.count);
  if (!renderer) { canvas.remove(); return () => {}; }

  const expNo = document.getElementById("expNo"), awake = document.getElementById("awake");
  const change = document.getElementById("change"), burstBtn = document.getElementById("burstBtn");
  let paused = false, holdTimer = 0, ticks = 0, awakeShown = -1;
  let manual = false, frames = 0;                         // __render mode: the clock is frames / 60
  const clock = () => (manual ? frames * 1000 / 60 : performance.now());

  function tick(dt: number, rawDt: number, now: number) {
    document.body.classList.toggle("burst", input.holdKey || input.holdPtr);
    const [W, H] = renderer!.size();
    const share = sim.step(dt, rawDt, now, W, H);
    if ((++ticks & 7) === 0) {
      const pct = Math.round(share * 100);
      if (pct !== awakeShown && awake) { awakeShown = pct; awake.textContent = String(pct).padStart(2, "0") + "%"; }
    }
  }
  function nextFormation() {
    const form = sim.nextFormation();
    if (expNo) expNo.textContent = String(form + 1).padStart(3, "0");
  }

  /* ───────────── input ───────────── */
  const ptr = input.ptr;
  const at = (e: PointerEvent) => { ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = -(e.clientY / innerHeight * 2 - 1); ptr.inside = true; ptr.active = clock(); };
  const onMove = (e: PointerEvent) => at(e);
  const onDown = (e: PointerEvent) => {
    at(e);
    if (e.target instanceof Element && e.target.closest("a,button")) return;
    clearTimeout(holdTimer); holdTimer = window.setTimeout(() => { input.holdPtr = true; }, 220);   // press & hold = burst
  };
  const release = (e?: PointerEvent) => { clearTimeout(holdTimer); input.holdPtr = false; if (e && e.pointerType === "touch") ptr.inside = false; };
  const onLeave = () => { ptr.inside = false; };
  const onBlur = () => { input.holdKey = false; release(); };
  const onContext = (e: Event) => { if (input.holdPtr) e.preventDefault(); };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.code === "Space") { if (!(e.target instanceof Element && e.target.closest("a,#change"))) { e.preventDefault(); input.holdKey = true; } }
    else if (e.code === "KeyF" && !e.repeat) nextFormation();
    else if (e.code === "KeyP" && !e.repeat) paused = !paused;
  };
  const onKeyUp = (e: KeyboardEvent) => { if (e.code === "Space") input.holdKey = false; };
  const onBurstDown = () => { input.holdPtr = true; };   // released by the global pointerup
  const noMenu = (e: Event) => e.preventDefault();
  addEventListener("pointermove", onMove, { passive: true });
  addEventListener("pointerdown", onDown);
  addEventListener("pointerup", release); addEventListener("pointercancel", release);
  document.addEventListener("pointerleave", onLeave);
  addEventListener("blur", onBlur);
  addEventListener("contextmenu", onContext);
  addEventListener("keydown", onKeyDown);
  addEventListener("keyup", onKeyUp);
  change?.addEventListener("click", nextFormation);
  burstBtn?.addEventListener("pointerdown", onBurstDown);
  burstBtn?.addEventListener("contextmenu", noMenu);

  /* ───────────── frame ───────────── */
  let last = performance.now(), quality = 1, slow = 0, count = 0, raf = 0;
  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const rawDt = (now - last) / 1000; last = now;
    const dt = paused ? 0 : Math.min(rawDt, 1 / 30) * timeScale;
    renderer!.resize(quality);
    // adaptive resolution: step down if the device cannot hold ~45 fps
    if (rawDt < 0.2 && ++count > 90) {
      slow += rawDt > 0.024 ? 1 : -0.5; slow = Math.max(0, slow);
      if (slow > 50 && quality > 0.55) { quality *= 0.82; slow = 0; count = 0; }
    }
    tick(dt, rawDt, now);
    renderer!.draw(sim.S);
  }
  raf = requestAnimationFrame(frame);

  /* ───────────── hooks ───────────── */
  window.__hero = {
    burst: (on) => { input.holdKey = !!on; },
    next: nextFormation,
    leave: () => { sim.leave(); },
    ambient: (on) => { sim.setAmbient(!!on); },
    warp: (sec) => { for (let i = 0, n = Math.round(sec * 60); i < n; i++) tick(1 / 60, 1 / 60, clock()); },
    stats: () => ({ ...sim.stats(), pct: awake?.textContent ?? "", quality }),
  };
  function rebuild() {                                     // a fresh world: same seed, same intro
    rnd = makeRng(); sim = createSim(rnd, reduced, input); renderer!.setParticles(buildParticles(rnd).data);
    Object.assign(ptr, { sx: 0, sy: 0, strength: 0 }); frames = 0; ticks = 0; awakeShown = -1;
    if (expNo) expNo.textContent = "001";
  }
  window.__render = (t) => {
    const target = Math.max(0, Math.round(t * 60));
    if (!manual) { manual = true; cancelAnimationFrame(raf); rebuild(); }
    else if (target < frames) rebuild();                   // back in time: replay from the start
    while (frames < target) { frames++; tick(1 / 60 * timeScale, 1 / 60, clock()); }
    renderer.resize(1);
    renderer.draw(sim.S);
  };

  return () => {
    cancelAnimationFrame(raf); clearTimeout(holdTimer);
    removeEventListener("pointermove", onMove);
    removeEventListener("pointerdown", onDown);
    removeEventListener("pointerup", release); removeEventListener("pointercancel", release);
    document.removeEventListener("pointerleave", onLeave);
    removeEventListener("blur", onBlur);
    removeEventListener("contextmenu", onContext);
    removeEventListener("keydown", onKeyDown);
    removeEventListener("keyup", onKeyUp);
    change?.removeEventListener("click", nextFormation);
    burstBtn?.removeEventListener("pointerdown", onBurstDown);
    burstBtn?.removeEventListener("contextmenu", noMenu);
    delete window.__hero; delete window.__render;
  };
}

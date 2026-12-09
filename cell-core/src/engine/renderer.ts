import { BG_FS, BLUR_FS, COMP_FS, DOF_FS, FS_TRI, GLOW_FS, PART_FS, PART_VS, SPHERE_FS, SPHERE_VS } from "./shaders";
import { PS } from "./particles";
import { STRIDE, type Frame } from "./sim";

// Raw WebGL2: one instanced sphere mesh stretched into capsules, GPU-driven particles, then the post chain
// (multisampled scene → quarter-res glow of the awakened spheres → depth of field → composite with chromatic fringe,
// vignette and grain).

type Prog = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };
interface Target { t: WebGLTexture; f: WebGLFramebuffer }

export function createRenderer(canvas: HTMLCanvasElement, sphereCount: number, particles: Float32Array, particleCount: number) {
  const ctx = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!ctx) return null;                                  // the CSS gradient on <body> stays as the fallback
  const gl = ctx;

  function shader(type: number, src: string) {
    const s = gl.createShader(type);
    if (!s) throw new Error("createShader failed"); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) + "\n" + src);
    return s;
  }
  function program(vs: string, fs: string): Prog {
    const p = gl.createProgram(); gl.attachShader(p, shader(gl.VERTEX_SHADER, vs)); gl.attachShader(p, shader(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "link failed");
    const u: Prog["u"] = {}, n: number = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const info = gl.getActiveUniform(p, i); if (info) u[info.name] = gl.getUniformLocation(p, info.name); }
    return { p, u };
  }

  let progSphere: Prog, progGlow: Prog, progBg: Prog, progPart: Prog, progBlur: Prog, progDof: Prog, progComp: Prog;
  try {
    progSphere = program(SPHERE_VS, SPHERE_FS); progGlow = program(SPHERE_VS, GLOW_FS);
    progBg = program(FS_TRI, BG_FS); progPart = program(PART_VS, PART_FS);
    progBlur = program(FS_TRI, BLUR_FS); progDof = program(FS_TRI, DOF_FS); progComp = program(FS_TRI, COMP_FS);
  } catch (e) { console.error(e); return null; }

  /* sphere mesh: lat/long sphere whose equator (y = 0) stays put when the caps are pulled apart */
  const LAT = 16, LON = 26, sv: number[] = [], si: number[] = [];
  for (let y = 0; y <= LAT; y++) {
    const th = y / LAT * Math.PI, cy = y === LAT / 2 ? 0 : Math.cos(th), r = Math.sin(th);
    for (let x = 0; x <= LON; x++) { const ph = x / LON * Math.PI * 2; sv.push(Math.cos(ph) * r, cy, Math.sin(ph) * r); }
  }
  for (let y = 0; y < LAT; y++) for (let x = 0; x < LON; x++) {
    const a = y * (LON + 1) + x, b = a + LON + 1; si.push(a, a + 1, b, a + 1, b + 1, b);
  }
  const vaoSphere = gl.createVertexArray(); gl.bindVertexArray(vaoSphere);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(sv), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(si), gl.STATIC_DRAW);
  const instBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, instBuf); gl.bufferData(gl.ARRAY_BUFFER, sphereCount * STRIDE * 4, gl.DYNAMIC_DRAW);
  ([[1, 3, 0], [2, 3, 3], [3, 1, 6], [4, 3, 7], [5, 1, 10]] as const).forEach(([loc, size, off]) => {
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, STRIDE * 4, off * 4); gl.vertexAttribDivisor(loc, 1);
  });

  /* particle orbits */
  const vaoPart = gl.createVertexArray(); gl.bindVertexArray(vaoPart);
  const partBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, partBuf); gl.bufferData(gl.ARRAY_BUFFER, particles, gl.STATIC_DRAW);
  ([[0, 3, 0], [1, 3, 3], [2, 4, 6], [3, 3, 10]] as const).forEach(([loc, size, off]) => { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, PS * 4, off * 4); });
  const vaoTri = gl.createVertexArray();
  gl.bindVertexArray(null);

  /* render targets */
  let W = 0, H = 0, GW = 0, GH = 0;
  let rt: { ms: WebGLFramebuffer; msColor: WebGLRenderbuffer; msDepth: WebGLRenderbuffer; scene: Target; dof: Target; glowA: Target; glowB: Target } | null = null;
  function tex(w: number, h: number): Target {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { t, f };
  }
  /** Matches the drawing buffer to the canvas (DPR capped at 1.75, times the adaptive quality). */
  function resize(quality: number) {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75) * quality;
    const vv = window.visualViewport;
    const cssW = Math.max(canvas.clientWidth || 0, vv?.width ?? 0, window.innerWidth || 0);
    const cssH = Math.max(canvas.clientHeight || 0, vv?.height ?? 0, window.innerHeight || 0);
    const w = Math.max(2, Math.round(cssW * dpr)), h = Math.max(2, Math.round(cssH * dpr));
    if (w === W && h === H) return;
    W = canvas.width = w; H = canvas.height = h; GW = Math.max(2, W >> 2); GH = Math.max(2, H >> 2);
    if (rt) {
      [rt.scene, rt.dof, rt.glowA, rt.glowB].forEach((o) => { gl.deleteTexture(o.t); gl.deleteFramebuffer(o.f); });
      gl.deleteRenderbuffer(rt.msColor); gl.deleteRenderbuffer(rt.msDepth); gl.deleteFramebuffer(rt.ms);
    }
    const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES) as number);
    const ms = gl.createFramebuffer(), msColor = gl.createRenderbuffer(), msDepth = gl.createRenderbuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, ms);
    gl.bindRenderbuffer(gl.RENDERBUFFER, msColor); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.RGBA8, W, H);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, msColor);
    gl.bindRenderbuffer(gl.RENDERBUFFER, msDepth); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT24, W, H);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, msDepth);
    rt = { ms, msColor, msDepth, scene: tex(W, H), dof: tex(W, H), glowA: tex(GW, GH), glowB: tex(GW, GH) };
  }

  /** Swaps in fresh particle data (a replay from t = 0 rebuilds the world). */
  function setParticles(data: Float32Array) { gl.bindBuffer(gl.ARRAY_BUFFER, partBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data); }

  function draw(S: Frame) {
    if (!rt) return;
    const { aspect, tanH, eye, focus, R, view, proj, inst, time, partT } = S, burstS = S.burst, heartS = S.heart;

    /* 1 — scene (multisampled) */
    gl.bindFramebuffer(gl.FRAMEBUFFER, rt.ms); gl.viewport(0, 0, W, H);
    gl.disable(gl.BLEND); gl.depthMask(true); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(progBg.p); gl.uniform1f(progBg.u.uAspect, aspect); gl.uniform1f(progBg.u.uBurst, burstS);
    gl.bindVertexArray(vaoTri); gl.drawArrays(gl.TRIANGLES, 0, 3);

    if (S.showSpheres) {
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.CULL_FACE);
      gl.bindVertexArray(vaoSphere); gl.bindBuffer(gl.ARRAY_BUFFER, instBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, inst);
      gl.useProgram(progSphere.p);
      gl.uniformMatrix4fv(progSphere.u.uView, false, view); gl.uniformMatrix4fv(progSphere.u.uProj, false, proj); gl.uniformMatrix3fv(progSphere.u.uRot, false, R);
      gl.uniform3fv(progSphere.u.uCam, eye); gl.uniform1f(progSphere.u.uFocus, focus);
      gl.drawElementsInstanced(gl.TRIANGLES, si.length, gl.UNSIGNED_SHORT, 0, sphereCount);
      gl.disable(gl.CULL_FACE);
    }

    gl.depthMask(false); gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE);
    gl.useProgram(progPart.p);
    gl.uniformMatrix4fv(progPart.u.uView, false, view); gl.uniformMatrix4fv(progPart.u.uProj, false, proj);
    gl.uniform1f(progPart.u.uT, partT); gl.uniform1f(progPart.u.uTime, time); gl.uniform1f(progPart.u.uPx, H * 0.5 / tanH);
    gl.uniform1f(progPart.u.uFocus, focus); gl.uniform1f(progPart.u.uBurst, burstS); gl.uniform1f(progPart.u.uHeart, heartS);
    gl.bindVertexArray(vaoPart); gl.drawArrays(gl.POINTS, 0, particleCount);
    gl.depthMask(true); gl.disable(gl.DEPTH_TEST);

    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, rt.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, rt.scene.f);
    gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);

    /* 2 — glow of the awakened spheres, quarter resolution */
    gl.bindFramebuffer(gl.FRAMEBUFFER, rt.glowA.f); gl.viewport(0, 0, GW, GH);
    gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    if (S.showSpheres) {
      gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(progGlow.p);
      gl.uniformMatrix4fv(progGlow.u.uView, false, view); gl.uniformMatrix4fv(progGlow.u.uProj, false, proj); gl.uniformMatrix3fv(progGlow.u.uRot, false, R);
      gl.bindVertexArray(vaoSphere); gl.drawElementsInstanced(gl.TRIANGLES, si.length, gl.UNSIGNED_SHORT, 0, sphereCount);
      gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND);
    } else {
      gl.disable(gl.BLEND);
    }
    gl.useProgram(progBlur.p); gl.bindVertexArray(vaoTri); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(progBlur.u.uT, 0);
    for (let p = 0; p < 3; p++) {
      const s = 1 + p * 1.1;
      gl.bindFramebuffer(gl.FRAMEBUFFER, rt.glowB.f); gl.bindTexture(gl.TEXTURE_2D, rt.glowA.t); gl.uniform2f(progBlur.u.uDir, s / GW, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, rt.glowA.f); gl.bindTexture(gl.TEXTURE_2D, rt.glowB.t); gl.uniform2f(progBlur.u.uDir, 0, s / GH); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    /* 3 — depth of field */
    gl.bindFramebuffer(gl.FRAMEBUFFER, rt.dof.f); gl.viewport(0, 0, W, H);
    gl.useProgram(progDof.p); gl.bindTexture(gl.TEXTURE_2D, rt.scene.t); gl.uniform1i(progDof.u.uT, 0);
    gl.uniform2f(progDof.u.uPx, 1 / W, 1 / H); gl.uniform1f(progDof.u.uMaxR, H * 0.0105);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    /* 4 — composite: chromatic fringe, glow, vignette, grain */
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.useProgram(progComp.p);
    gl.bindTexture(gl.TEXTURE_2D, rt.dof.t); gl.uniform1i(progComp.u.uT, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, rt.glowA.t); gl.uniform1i(progComp.u.uGlow, 1); gl.activeTexture(gl.TEXTURE0);
    gl.uniform1f(progComp.u.uGlowAmt, 0.34 - 0.10 * burstS); gl.uniform1f(progComp.u.uTime, time % 10); gl.uniform1f(progComp.u.uCA, 0.016 + 0.012 * burstS);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  return { resize, draw, setParticles, size: () => [W, H] as const };
}

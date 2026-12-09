// The GLSL of the scene, exactly as designed (WebGL2, GLSL ES 3.00). Every number here is tuned with the others.

export const HEAD = '#version 300 es\nprecision highp float;\n';
export const FS_TRI = HEAD + `out vec2 vUv; void main(){ vec2 p = vec2(float((gl_VertexID<<1)&2), float(gl_VertexID&2)); vUv = p; gl_Position = vec4(p*2.-1., 0., 1.); }`;

/* spheres — one unit sphere, stretched into a capsule along the instance velocity */
export const SPHERE_VS = HEAD + `
  layout(location=0) in vec3 aP;
  layout(location=1) in vec3 iPos;
  layout(location=2) in vec3 iAxis;      // direction × half length of the capsule body
  layout(location=3) in float iRad;
  layout(location=4) in vec3 iCol;
  layout(location=5) in float iHeat;
  uniform mat4 uView, uProj; uniform mat3 uRot;
  out vec3 vN; out vec3 vW; out vec3 vCol; out float vHeat; out float vDist;
  void main(){
    float hl = length(iAxis);
    vec3 a = hl > 1e-4 ? iAxis / hl : vec3(0., 1., 0.);
    vec3 ref = abs(a.z) < .9 ? vec3(0., 0., 1.) : vec3(1., 0., 0.);
    vec3 b = normalize(cross(a, ref)), c = cross(a, b);
    vec3 n = aP.x * b + aP.y * a + aP.z * c;
    vec3 p = iPos + n * iRad + a * sign(aP.y) * hl;
    vec3 w = uRot * p;
    vec4 v = uView * vec4(w, 1.);
    vN = uRot * n; vW = w; vCol = iCol; vHeat = iHeat; vDist = -v.z;
    gl_Position = uProj * v;
  }`;
export const SPHERE_FS = HEAD + `
  in vec3 vN; in vec3 vW; in vec3 vCol; in float vHeat; in float vDist;
  uniform vec3 uCam; uniform float uFocus;
  out vec4 o;
  void main(){
    vec3 N = normalize(vN), V = normalize(uCam - vW);
    vec3 L = normalize(vec3(-.42, .82, .52));
    float wrap = dot(N, L) * .5 + .5;
    // soft matte body: lit side keeps the swatch, shadow drifts toward sky blue
    vec3 shade = mix(vec3(.55, .78, .92), vCol, .58) * .88;
    vec3 col = mix(shade, vCol, smoothstep(-.06, .52, wrap));
    col += vCol * (N.y * .5 + .5) * .05;
    float fres = pow(1. - max(dot(N, V), 0.), 3.);
    col += fres * vec3(.95, .90, .82) * .10;
    col += pow(max(dot(N, normalize(L + V)), 0.), 28.) * .10;
    col += vCol * vHeat * .06;                                  // awakened spheres glow from within
    float far = smoothstep(uFocus + 1.2, uFocus + 6.5, vDist);
    col = mix(col, vec3(.72, .86, .95), far * .38);              // depth haze into light blue
    float coc = clamp((abs(vDist - uFocus) - .8) / 3.2, 0., 1.);
    o = vec4(col, coc);
  }`;
export const GLOW_FS = HEAD + `
  in vec3 vN; in vec3 vW; in vec3 vCol; in float vHeat; in float vDist;
  out vec4 o;
  void main(){ o = vec4(vCol * vHeat * vHeat * .7, 1.); }`;

/* background — cream white at the top into light blue */
export const BG_FS = HEAD + `
  in vec2 vUv; uniform float uAspect; uniform float uBurst; out vec4 o;
  float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main(){
    vec2 q = vec2((vUv.x - .5) * uAspect, vUv.y);
    vec3 top = vec3(1.0, .992, .976), mid = vec3(.839, .922, .973);
    vec3 c = mix(mid, top, smoothstep(.05, 1., q.y));
    float g = exp(-pow(length(vec2(q.x * .50, q.y + .30)) * 1.42, 2.2));
    c = mix(c, vec3(.55, .85, .97), clamp(g * 1.2, 0., 1.) * .28);            // soft cyan floor wash
    c += vec3(.45, .85, .88) * .08 * exp(-pow((q.y + .02) * 3.4, 2.)) * exp(-q.x * q.x * .55);  // light turquoise horizon
    c += vec3(.91, .35, .24) * (.02 + .08 * uBurst) * exp(-pow((q.y + .08) * 5., 2.)) * exp(-q.x * q.x * .9);
    c += (h(gl_FragCoord.xy) - .5) / 255.;
    o = vec4(c, 0.);
  }`;

/* particles — every point rides its own tilted orbit, evaluated on the GPU */
export const PART_VS = HEAD + `
  layout(location=0) in vec3 aE1;
  layout(location=1) in vec3 aE2;
  layout(location=2) in vec4 aPar;       // radius, phase, speed, seed
  layout(location=3) in vec3 aMisc;      // size, tone, wobble
  uniform mat4 uView, uProj; uniform float uT, uPx, uFocus, uBurst, uTime, uHeart;
  out vec4 vCol;
  void main(){
    float a = aPar.y + uT * aPar.z, s = aPar.w * 6.2831;
    vec3 p = (cos(a) * aE1 + sin(a) * aE2) * aPar.x * (1. + .12 * uBurst);
    p.x *= 1.32;
    p += aMisc.z * vec3(sin(a * 3.1 + s), sin(a * 2.3 + s * 1.7), cos(a * 2.7 + s * .6));
    vec4 v = uView * vec4(p, 1.);
    float dist = -v.z, blur = 1. + abs(dist - uFocus) * .55;
    float px = aMisc.x * uPx / dist * blur;
    gl_PointSize = max(px, 1.5);
    float tw = .65 + .35 * sin(uTime * (1. + aPar.w * 2.) + s * 3.);
    float alpha = min(1., px / 1.5) * tw * (.95 + .8 * uBurst) / (blur * blur);
    // yellow, light green, turquoise, orange-red, cyan blue
    vec3 c = aMisc.y < .20 ? vec3(.96, .88, .42)
           : aMisc.y < .40 ? vec3(.66, .91, .54)
           : aMisc.y < .60 ? vec3(.31, .80, .77)
           : aMisc.y < .80 ? vec3(.91, .35, .24)
                           : vec3(.36, .78, .96);
    // heart formation: wash particles toward pink
    vec3 pink = vec3(.96, .48, .78);
    c = mix(c, pink, uHeart * (.62 + .28 * aMisc.y));
    vCol = vec4(c, alpha);
    gl_Position = uProj * v;
  }`;
export const PART_FS = HEAD + `
  in vec4 vCol; out vec4 o;
  void main(){
    float d = length(gl_PointCoord - .5) * 2.;
    float a = smoothstep(1., .35, d);
    o = vec4(vCol.rgb * vCol.a * a, 0.);
  }`;

/* post */
export const BLUR_FS = HEAD + `
  in vec2 vUv; uniform sampler2D uT; uniform vec2 uDir; out vec4 o;
  void main(){
    vec3 c = texture(uT, vUv).rgb * .227;
    c += (texture(uT, vUv + uDir * 1.385).rgb + texture(uT, vUv - uDir * 1.385).rgb) * .316;
    c += (texture(uT, vUv + uDir * 3.231).rgb + texture(uT, vUv - uDir * 3.231).rgb) * .070;
    o = vec4(c, 1.);
  }`;
export const DOF_FS = HEAD + `
  in vec2 vUv; uniform sampler2D uT; uniform vec2 uPx; uniform float uMaxR; out vec4 o;
  float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
  void main(){
    vec4 c0 = texture(uT, vUv);
    vec3 acc = c0.rgb; float w = 1.;
    float j = ign(gl_FragCoord.xy) * 1.3;
    for (int i = 0; i < 30; i++) {
      float r = sqrt((float(i) + .5) / 30.), a = float(i) * 2.39996 + j;
      vec4 s = texture(uT, vUv + vec2(cos(a), sin(a)) * r * uMaxR * uPx);
      float k = smoothstep(r - .12, r + .04, s.a);      // a tap only spreads as far as its own blur
      acc += s.rgb * k; w += k;
    }
    o = vec4(acc / w, 1.);
  }`;
export const COMP_FS = HEAD + `
  in vec2 vUv; uniform sampler2D uT, uGlow; uniform float uGlowAmt, uTime, uCA; out vec4 o;
  float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + uTime) * 43758.5453); }
  void main(){
    vec2 d = vUv - .5; float r2 = dot(d, d);
    vec2 off = d * r2 * uCA;
    vec3 c = vec3(texture(uT, vUv + off).r, texture(uT, vUv).g, texture(uT, vUv - off).b);
    vec3 g = vec3(texture(uGlow, vUv + off).r, texture(uGlow, vUv).g, texture(uGlow, vUv - off).b);
    c += g * uGlowAmt;
    c *= 1. - r2 * .42;
    c += (h(gl_FragCoord.xy) - .5) * .028;
    o = vec4(c, 1.);
  }`;

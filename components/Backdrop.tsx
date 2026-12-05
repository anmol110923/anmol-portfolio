"use client";
import { useEffect, useRef } from "react";

// Flowing "silk" light behind the page: a single full-screen WebGL shader
// (no libraries). Drawn at reduced resolution and ~30fps, paused when the tab
// is hidden, frozen for reduced-motion users, and faded as you scroll so the
// content below the hero stays easy to read.

const VERT = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`;

const FRAG = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uA;      // deep tone
uniform vec3 uB;      // mid tone
uniform vec3 uC;      // highlight
uniform float uGain;  // overall strength

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  float t = uTime * 0.07;

  // tilt the fabric
  float ang = -0.42;
  p = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * p;
  p += vec2(0.15, -0.28);

  // domain-warp so the folds drift and twist
  vec2 q = p;
  q.y += 0.22 * sin(q.x * 1.9 + t * 3.1) + 0.07 * sin(q.x * 4.7 - t * 2.3);
  q.x += 0.12 * sin(q.y * 2.6 + t * 1.7);

  // layered folds
  float f1 = 0.5 + 0.5 * sin(q.y * 6.5 + 2.2 * sin(q.x * 1.6 + t * 2.0));
  float f2 = 0.5 + 0.5 * sin(q.y * 11.0 - 1.4 * sin(q.x * 2.4 - t * 1.4) + 1.3);
  float folds = pow(f1, 2.6) * 0.75 + pow(f2, 5.0) * 0.45;

  // keep the fabric to a broad ribbon, brightest along its crest
  float ribbon = smoothstep(1.05, 0.05, abs(q.y - 0.05));
  float crest = pow(smoothstep(0.55, 0.0, abs(q.y + 0.08 * sin(q.x * 3.0 + t))), 2.0);

  vec3 col = mix(uA, uB, smoothstep(-0.9, 0.9, q.x + 0.3 * folds));
  col = mix(col, uC, clamp(folds * 0.55 + crest * 0.5, 0.0, 1.0));

  // strongest near the top of the screen, like light from above
  float top = smoothstep(-0.1, 1.0, uv.y);
  float alpha = ribbon * (0.25 + 0.75 * folds) * (0.35 + 0.65 * top) * uGain;

  // a touch of film grain so gradients never band
  alpha += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) * 0.025;
  alpha = clamp(alpha, 0.0, 0.7);
  gl_FragColor = vec4(col * alpha, alpha);
}
`;

type Palette = { a: number[]; b: number[]; c: number[]; gain: number };
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const PALETTES: Record<"dark" | "light", Palette> = {
  dark: { a: hex("#0a1450"), b: hex("#2f3fd8"), c: hex("#8a98f0"), gain: 0.62 },
  light: { a: hex("#b9c6ff"), b: hex("#dcc4ff"), c: hex("#f4f1ff"), gain: 0.5 },
};

export default function Backdrop() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const gl = el.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
    if (!gl) return; // no WebGL: the plain background still looks fine

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn("[backdrop] shader:", gl.getShaderInfoLog(s));
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn("[backdrop] link:", gl.getProgramInfoLog(prog));
      return;
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const u = (n: string) => gl.getUniformLocation(prog, n);
    const uRes = u("uRes"), uTime = u("uTime"), uA = u("uA"), uB = u("uB"), uC = u("uC"), uGain = u("uGain");

    // Smoothly blend palettes when the theme changes.
    const cur = { ...PALETTES.dark, a: [...PALETTES.dark.a], b: [...PALETTES.dark.b], c: [...PALETTES.dark.c] };
    const target = () => PALETTES[document.documentElement.dataset.theme === "light" ? "light" : "dark"];
    const snap = target();
    cur.a = [...snap.a]; cur.b = [...snap.b]; cur.c = [...snap.c]; cur.gain = snap.gain;

    const SCALE = 0.5; // render at half resolution; the soft look hides it
    const resize = () => {
      const w = Math.max(1, Math.round(window.innerWidth * SCALE));
      const h = Math.max(1, Math.round(window.innerHeight * SCALE));
      el.width = w;
      el.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h);
    };
    resize();
    window.addEventListener("resize", resize);

    const fade = () => {
      const k = Math.min(1, window.scrollY / (window.innerHeight * 1.1));
      el.style.opacity = String(1 - k * 0.65);
    };
    fade();
    window.addEventListener("scroll", fade, { passive: true });

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let raf = 0;
    let last = 0;

    const draw = (now: number) => {
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const tp = target();
      const mix = (from: number[], to: number[]) => from.forEach((v, i) => (from[i] = v + (to[i] - v) * 0.08));
      mix(cur.a, tp.a);
      mix(cur.b, tp.b);
      mix(cur.c, tp.c);
      cur.gain += (tp.gain - cur.gain) * 0.08;
      gl.uniform3fv(uA, cur.a);
      gl.uniform3fv(uB, cur.b);
      gl.uniform3fv(uC, cur.c);
      gl.uniform1f(uGain, cur.gain);
      gl.uniform1f(uTime, reduced ? 12 : (now - start) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (document.hidden || now - last < 33) return; // ~30fps is plenty for slow silk
      last = now;
      draw(now);
    };
    if (reduced) {
      // Still follow theme changes, just without motion.
      const tick = (now: number) => {
        draw(now);
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    } else {
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", fade);
      // Free our resources but keep the context: React may remount this
      // component onto the same canvas, and a lost context never draws again.
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    };
  }, []);

  return (
    <div className="backdrop" aria-hidden="true">
      <canvas ref={canvas} className="backdrop-silk" />
      <div className="backdrop-grid" />
    </div>
  );
}

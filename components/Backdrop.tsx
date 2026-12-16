"use client";
import { useEffect, useRef } from "react";

// Blue silk behind the hero, after 21st.dev: slow diagonal folds of deep
// blue over a near-black page, lit along their crests. One small WebGL
// shader, no libraries. Drawn at a third of the screen's resolution and
// ~30fps, paused when the tab is hidden or the hero is scrolled away, and
// frozen for reduced-motion users.

const VERT = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`;

const FRAG = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform float uGain;   // overall strength (lower on the light theme)
uniform float uSat;    // unused, kept for the theme easing

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float ar = uRes.x / uRes.y;
  vec2 p = vec2((uv.x - 0.5) * ar, uv.y);
  float t = uTime * 0.07;

  // warp the plane twice so the folds bend like cloth
  vec2 q = p * 1.5;
  q += 0.38 * vec2(sin(q.y * 1.6 + t * 2.6), sin(q.x * 1.2 - t * 2.0));
  q += 0.18 * vec2(sin(q.y * 3.1 - t * 1.5), sin(q.x * 2.6 + t * 1.8));
  float w = q.x * 1.25 + q.y * 1.7;           // folds run on a diagonal
  float fold = 0.5 + 0.5 * sin(w * 2.1 + sin(w * 0.8 - t * 1.3) * 1.4);

  float body = smoothstep(0.1, 1.0, fold);
  float crest = pow(fold, 16.0);
  vec3 col = vec3(0.01, 0.03, 0.22) * body;                 // deep navy in the troughs
  col = mix(col, vec3(0.02, 0.16, 1.0), pow(body, 3.2) * 0.9); // electric blue on the folds
  col += vec3(0.55, 0.66, 1.0) * crest * 0.5;               // light caught on the crests

  // strongest at the top corners, quieter behind the headline, gone by mid page
  float top = smoothstep(0.22, 1.0, uv.y);
  float mid = exp(-pow((uv.x - 0.5) * 2.4, 2.0)) * smoothstep(0.35, 0.8, uv.y);
  col *= top * (1.0 - 0.6 * mid) * uGain;

  float a = clamp(max(col.r, max(col.g, col.b)), 0.0, 0.95);
  // a touch of film grain so the folds never band
  a = clamp(a + (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) * 0.02, 0.0, 0.95);
  gl_FragColor = vec4(min(col, vec3(a)), a);
}
`;

const MODES = {
  dark: { gain: 1.0, sat: 1.0 },
  light: { gain: 0.55, sat: 1.0 },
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

    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uGain = gl.getUniformLocation(prog, "uGain");
    const uSat = gl.getUniformLocation(prog, "uSat");

    // Ease between themes instead of snapping.
    const target = () => MODES[document.documentElement.dataset.theme === "light" ? "light" : "dark"];
    const cur = { ...target() };

    const SCALE = 0.34; // the glow is all soft edges, so a small buffer is enough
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

    // Fade the glow out as the hero scrolls away so text stays easy to read.
    const fade = () => {
      const k = Math.min(1, window.scrollY / (window.innerHeight * 1.1));
      el.style.opacity = String(1 - k * 0.8);
    };
    fade();
    window.addEventListener("scroll", fade, { passive: true });

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let raf = 0;
    let last = 0;

    const draw = (now: number) => {
      const tp = target();
      cur.gain += (tp.gain - cur.gain) * 0.08;
      cur.sat += (tp.sat - cur.sat) * 0.08;
      gl.uniform1f(uGain, cur.gain);
      gl.uniform1f(uSat, cur.sat);
      gl.uniform1f(uTime, reduced ? 20 : (now - start) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const settled = () => {
      const tp = target();
      return Math.abs(cur.gain - tp.gain) < 0.002 && Math.abs(cur.sat - tp.sat) < 0.002;
    };

    // When nothing would change on screen, skip the frame: the canvas keeps
    // showing its last image and the GPU gets a rest.
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (document.hidden || now - last < 33) return; // ~30fps is plenty for a slow glow
      const still = reduced || window.scrollY > window.innerHeight * 1.3;
      if (still && settled() && last !== 0) return;
      last = now;
      draw(now);
    };
    raf = requestAnimationFrame(loop);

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
      <canvas ref={canvas} className="backdrop-glow" />
    </div>
  );
}

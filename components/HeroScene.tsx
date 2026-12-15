"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Float,
  Html,
  Lightformer,
  PresentationControls,
} from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { setState, voiceLevel } from "@/lib/store";
import { scrollToProject } from "@/lib/scroll";

const isDark = () =>
  typeof document !== "undefined" && document.documentElement.dataset.theme === "dark";

/* ---------------- helpers ---------------- */
function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

// Draw onto a canvas and hand back a texture (used for logos and windows).
function useCanvasTexture(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, done: () => void) => void,
  deps: unknown[]
) {
  const [tex, setTex] = useState<THREE.CanvasTexture | null>(null);
  useEffect(() => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d")!;
    let t: THREE.CanvasTexture | null = null;
    draw(ctx, () => {
      t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      setTex(t);
    });
    return () => t?.dispose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return tex;
}

/* ---------------- logo tiles ---------------- */
// Every tile is the same square of dark glass with the brand mark in white,
// lit by the same colour as that project's case-study poster. One family,
// like a row of app icons, instead of six different logos side by side.
type Tone = "sand" | "sage" | "paper" | "ink";
type TileSpec = {
  tone: Tone;
  src?: string; // logo image, turned into a white mark
  mark?: "valkyrie" | "opaper"; // drawn marks for projects without a logo file
  size?: number; // fraction of the tile the mark may fill
};

// Same lights as the .art-* posters in globals.css.
const TONES: Record<Tone, [string, string, string, string]> = {
  sand: ["#f6c27a", "#b8702a", "#4a260b", "#140b04"],
  sage: ["#86e6b4", "#23845a", "#0c3322", "#050e09"],
  paper: ["#cddbff", "#5476c2", "#16244a", "#060912"],
  ink: ["#c0adff", "#6345e0", "#21145c", "#07051a"],
};

// Turn any logo into a clean white mark. Logos on a solid background are
// keyed against that background colour (so a maroon badge becomes a white
// crest with its lettering cut out); transparent logos keep their shape.
function whiteMark(img: HTMLImageElement) {
  const c = document.createElement("canvas");
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const ctx = c.getContext("2d")!;
  ctx.drawImage(img, 0, 0);
  const im = ctx.getImageData(0, 0, c.width, c.height);
  const d = im.data;
  const solid = d[3] > 200;
  const [br, bg, bb] = [d[0], d[1], d[2]];
  for (let i = 0; i < d.length; i += 4) {
    let a = d[i + 3] / 255;
    if (solid) {
      const dist = Math.hypot(d[i] - br, d[i + 1] - bg, d[i + 2] - bb) / 441;
      a *= Math.min(1, Math.max(0, (dist - 0.06) / 0.22));
    }
    d[i] = d[i + 1] = d[i + 2] = 255;
    d[i + 3] = Math.round(a * 255);
  }
  ctx.putImageData(im, 0, 0);

  // Trim to the mark itself, so every logo fills its tile by the same amount
  // whatever margins its image file came with.
  let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
  for (let y = 0; y < c.height; y++) {
    for (let x = 0; x < c.width; x++) {
      if (d[(y * c.width + x) * 4 + 3] > 24) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < x0) return c;
  const t = document.createElement("canvas");
  t.width = x1 - x0 + 1;
  t.height = y1 - y0 + 1;
  t.getContext("2d")!.drawImage(c, x0, y0, t.width, t.height, 0, 0, t.width, t.height);
  return t;
}

function displayFont() {
  const v = getComputedStyle(document.documentElement).getPropertyValue("--font-display").trim();
  return v || "system-ui, sans-serif";
}

function paintTile(ctx: CanvasRenderingContext2D, s: number, tone: Tone) {
  const [c0, c1, c2, c3] = TONES[tone];
  ctx.fillStyle = c3;
  ctx.fillRect(0, 0, s, s);
  const g = ctx.createRadialGradient(s * 0.82, s * 0.06, 0, s * 0.82, s * 0.06, s * 1.25);
  g.addColorStop(0, c0);
  g.addColorStop(0.22, c1);
  g.addColorStop(0.55, c2);
  g.addColorStop(0.9, c3);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  // keep the lower half dark so every mark sits on the same calm ground
  const shade = ctx.createLinearGradient(0, 0, 0, s);
  shade.addColorStop(0, "rgba(0,0,0,0)");
  shade.addColorStop(1, "rgba(0,0,0,0.55)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, s, s);
  // glass sheen across the top
  const sheen = ctx.createLinearGradient(0, 0, 0, s * 0.5);
  sheen.addColorStop(0, "rgba(255,255,255,0.16)");
  sheen.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, s, s * 0.5);
}

function drawValkyrie(ctx: CanvasRenderingContext2D, s: number) {
  const cx = s / 2;
  const cy = s * 0.5;
  const k = s * 0.24;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(cx - k, cy - k * 0.8);
  ctx.lineTo(cx - k * 0.42, cy - k * 0.8);
  ctx.lineTo(cx, cy + k * 0.3);
  ctx.lineTo(cx + k * 0.42, cy - k * 0.8);
  ctx.lineTo(cx + k, cy - k * 0.8);
  ctx.lineTo(cx + k * 0.17, cy + k * 0.95);
  ctx.lineTo(cx - k * 0.17, cy + k * 0.95);
  ctx.closePath();
  ctx.fill();
}

function drawOPaper(ctx: CanvasRenderingContext2D, s: number) {
  const font = displayFont();
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#ffffff";
  // a sheet of paper with a folded corner, then the name
  const w = s * 0.26;
  const h = s * 0.32;
  const x = s / 2 - w / 2;
  const y = s * 0.2;
  const f = w * 0.32;
  ctx.lineWidth = s * 0.028;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w - f, y);
  ctx.lineTo(x + w, y + f);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + w - f, y);
  ctx.lineTo(x + w - f, y + f);
  ctx.lineTo(x + w, y + f);
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.font = `800 ${Math.round(s * 0.13)}px ${font}`;
  ctx.fillText("O-PAPER", s / 2, s * 0.76);
}

function LogoTile({ tone, src, mark, size = 0.5 }: TileSpec) {
  const w = 1.15;
  const h = 1.15;
  const r = w * 0.23;
  const depth = 0.1;
  const bevel = 0.04;

  const body = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(roundedRect(w, h, r), {
      depth,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 5,
      curveSegments: 20,
    });
    g.translate(0, 0, -depth / 2);
    return g;
  }, [r]);

  // Front face: same rounded outline with UVs stretched across it.
  const face = useMemo(() => {
    const g = new THREE.ShapeGeometry(roundedRect(w, h, r), 20);
    const pos = g.attributes.position;
    const uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5);
    return g;
  }, [r]);

  const S = 512;
  const tex = useCanvasTexture(
    S,
    S,
    (ctx, done) => {
      paintTile(ctx, S, tone);
      if (mark === "valkyrie") {
        drawValkyrie(ctx, S);
        return done();
      }
      if (mark === "opaper") {
        const font = displayFont();
        document.fonts.load(`800 64px ${font}`).finally(() => {
          drawOPaper(ctx, S);
          done();
        });
        return;
      }
      if (!src) return done();
      const img = new Image();
      img.onload = () => {
        const m = whiteMark(img);
        const box = S * size;
        const k = Math.min(box / m.width, box / m.height);
        const dw = m.width * k;
        const dh = m.height * k;
        ctx.shadowColor = "rgba(0,0,0,0.35)";
        ctx.shadowBlur = S * 0.03;
        ctx.shadowOffsetY = S * 0.01;
        ctx.drawImage(m, (S - dw) / 2, (S - dh) / 2, dw, dh);
        done();
      };
      img.onerror = done;
      img.src = src;
    },
    [tone, src, mark, size]
  );

  const edge = TONES[tone][3];
  return (
    <group>
      {/* dark glass body, so the rim reads the same on every tile */}
      <mesh geometry={body}>
        <meshPhysicalMaterial color={edge} roughness={0.22} metalness={0.1} clearcoat={1} clearcoatRoughness={0.08} />
      </mesh>
      <mesh geometry={face} position={[0, 0, depth / 2 + bevel + 0.002]}>
        {/* keyed so the shader recompiles once the texture arrives */}
        <meshPhysicalMaterial
          key={tex ? tex.uuid : "empty"}
          map={tex}
          emissiveMap={tex}
          emissive={tex ? "#ffffff" : "#000000"}
          emissiveIntensity={0.55}
          color={tex ? "#ffffff" : edge}
          roughness={0.3}
          clearcoat={1}
          clearcoatRoughness={0.1}
        />
      </mesh>
    </group>
  );
}

/* ---------------- Anmol.ai: the talking bot at the centre ---------------- */
function AnmolAI() {
  const group = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const coreMat = useRef<THREE.MeshPhysicalMaterial>(null);
  const eyes = useRef<THREE.Group>(null);
  const eyeMats = useRef<THREE.MeshStandardMaterial[]>([]);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);
  const [hover, setHover] = useState(false);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const lvl = voiceLevel.current;
    if (group.current) {
      // Turn gently towards the pointer, like it's looking at you.
      const g = group.current;
      g.rotation.y += (state.pointer.x * 0.45 - g.rotation.y) * 0.06;
      g.rotation.x += (-state.pointer.y * 0.25 - g.rotation.x) * 0.06;
    }
    core.current?.scale.setScalar(1 + Math.sin(t * 1.6) * 0.015 + lvl * 0.1);
    if (coreMat.current) coreMat.current.emissiveIntensity = (isDark() ? 0.22 : 0.08) + lvl * 1.1;
    if (eyes.current) {
      // Blink every few seconds; eyes "talk" with the voice.
      const blink = t % 4.2 < 0.12 ? 0.1 : 1;
      eyes.current.scale.y = blink * (1 + lvl * 0.5);
      eyes.current.position.x = state.pointer.x * 0.06;
      eyes.current.position.y = 0.1 + state.pointer.y * 0.04;
    }
    for (const m of eyeMats.current) if (m) m.emissiveIntensity = 1.6 + lvl * 2.5;
    if (ringA.current) ringA.current.rotation.z = t * 0.35;
    if (ringB.current) ringB.current.rotation.z = -t * 0.22;
  });

  return (
    <Float speed={1.4} rotationIntensity={0.15} floatIntensity={0.5}>
      <group
        ref={group}
        position={[0, 0.05, 0]}
        onClick={(e) => {
          e.stopPropagation();
          setState({ chatOpen: true });
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHover(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHover(false);
          document.body.style.cursor = "";
        }}
      >
        {/* body */}
        <mesh ref={core}>
          <sphereGeometry args={[0.82, 64, 64]} />
          <meshPhysicalMaterial
            ref={coreMat}
            color="#eeeaff"
            emissive="#8f84ff"
            emissiveIntensity={0.2}
            roughness={0.18}
            clearcoat={1}
            clearcoatRoughness={0.1}
            iridescence={1}
            iridescenceIOR={1.35}
            iridescenceThicknessRange={[120, 480]}
          />
        </mesh>

        {/* visor + eyes */}
        <mesh position={[0, 0.06, 0.5]} scale={[0.6, 0.38, 0.36]}>
          <sphereGeometry args={[1, 48, 48]} />
          <meshPhysicalMaterial color="#12112a" roughness={0.12} clearcoat={1} metalness={0.2} />
        </mesh>
        <group position={[0, 0.1, 0.86]}>
          <group ref={eyes}>
            {[-0.17, 0.17].map((x, i) => (
              <mesh key={i} position={[x, 0, 0]}>
                <capsuleGeometry args={[0.05, 0.1, 8, 16]} />
                <meshStandardMaterial
                  ref={(m) => {
                    if (m) eyeMats.current[i] = m;
                  }}
                  color="#c9f6ff"
                  emissive="#8ff0ff"
                  emissiveIntensity={1.6}
                  toneMapped={false}
                />
              </mesh>
            ))}
          </group>
        </group>

        {/* antenna with a light that pulses when it speaks */}
        <mesh position={[0, 0.9, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 0.22, 12]} />
          <meshStandardMaterial color="#c9c3ef" metalness={0.6} roughness={0.3} />
        </mesh>
        <VoiceBeacon position={[0, 1.04, 0]} />

        {/* orbit rings */}
        <mesh ref={ringA} rotation={[Math.PI / 2.3, 0.2, 0]}>
          <torusGeometry args={[1.16, 0.016, 16, 160]} />
          <meshStandardMaterial color="#d9d2ff" emissive="#a99cff" emissiveIntensity={0.5} metalness={0.5} roughness={0.25} />
        </mesh>
        <mesh ref={ringB} rotation={[Math.PI / 1.8, -0.35, 0]}>
          <torusGeometry args={[1.34, 0.008, 12, 160]} />
          <meshStandardMaterial color="#ffd6e6" emissive="#ff9cc4" emissiveIntensity={0.45} />
        </mesh>

        <Html center wrapperClass="r3f-label" style={{ pointerEvents: "none" }} position={[0, -1.22, 0]} distanceFactor={9} zIndexRange={[10, 0]}>
          <div className={`obj-label anmolai-label ${hover ? "is-on" : "is-quiet"}`}>
            {hover ? "Hi! What do you want to know?" : "Anmol.ai · tap to talk"}
          </div>
        </Html>
      </group>
    </Float>
  );
}

function VoiceBeacon({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  useFrame((state) => {
    const lvl = voiceLevel.current;
    const s = 1 + lvl * 0.6 + Math.sin(state.clock.elapsedTime * 2) * 0.04;
    ref.current?.scale.setScalar(s);
    if (mat.current) mat.current.emissiveIntensity = 0.6 + lvl * 3;
  });
  return (
    <mesh ref={ref} position={position}>
      <sphereGeometry args={[0.09, 24, 24]} />
      <meshStandardMaterial ref={mat} color="#e9e4ff" emissive="#b9b0ff" emissiveIntensity={0.6} />
    </mesh>
  );
}

/* ---------------- hover/click wrapper ---------------- */
function Hoverable({
  children,
  position,
  rotation,
  label,
  project,
  floatSpeed = 1.4,
}: {
  children: ReactNode;
  position: [number, number, number];
  rotation: [number, number, number];
  label: string;
  project: string;
  floatSpeed?: number;
}) {
  const ref = useRef<THREE.Group>(null);
  const [hover, setHover] = useState(false);
  const target = useMemo(() => new THREE.Vector3(1, 1, 1), []);
  useFrame(() => {
    if (!ref.current) return;
    target.setScalar(hover ? 1.08 : 1);
    ref.current.scale.lerp(target, 0.15);
  });
  return (
    <Float speed={floatSpeed} rotationIntensity={0.35} floatIntensity={0.6}>
      <group
        ref={ref}
        position={position}
        rotation={rotation}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHover(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHover(false);
          document.body.style.cursor = "";
        }}
        onClick={(e) => {
          e.stopPropagation();
          scrollToProject(project);
        }}
      >
        {children}
        <Html center wrapperClass="r3f-label" style={{ pointerEvents: "none" }} position={[0, -0.85, 0]} distanceFactor={9} zIndexRange={[10, 0]}>
          <div className={`obj-label ${hover ? "is-on" : ""}`}>{label}</div>
        </Html>
      </group>
    </Float>
  );
}

/* ---------------- scene ---------------- */
type Item = {
  project: string;
  label: string;
  tile: TileSpec;
  pos: [number, number, number];
  mpos: [number, number, number]; // phone layout
  rot: [number, number, number];
  speed: number;
};

const items: Item[] = [
  {
    project: "o-paper",
    label: "CrackNonTech · campus growth",
    tile: { tone: "paper", src: "/logos/cracknontech.png", size: 0.46 },
    pos: [-1.85, -1.0, 1.1],
    mpos: [0, 2.15, -0.6],
    rot: [-0.15, 0.32, 0.05],
    speed: 1.7,
  },
  {
    project: "go24",
    label: "GO24 · 17 SKUs",
    tile: { tone: "sand", src: "/logos/go24.png", size: 0.66 },
    pos: [-3.35, -0.2, 0.1],
    mpos: [-1.55, -1.45, 0.4],
    rot: [0.12, 0.5, -0.06],
    speed: 1.2,
  },
  {
    project: "collegeindino",
    label: "CollegeInDino · 10k+ learners",
    tile: { tone: "sage", src: "/logos/collegeindino.png", size: 0.72 },
    pos: [2.0, 1.1, -0.6],
    mpos: [1.7, 1.35, -0.4],
    rot: [0.1, -0.4, 0.05],
    speed: 1.3,
  },
  {
    project: "valkyrie",
    label: "Valkyrie browser",
    tile: { tone: "ink", mark: "valkyrie" },
    pos: [3.35, -0.2, 0.1],
    mpos: [1.55, -1.45, 0.4],
    rot: [0.08, -0.5, 0.08],
    speed: 1.5,
  },
  {
    project: "o-paper",
    label: "O-Paper · 1,000+ paying",
    tile: { tone: "paper", mark: "opaper" },
    pos: [1.85, -1.0, 1.1],
    mpos: [0, -2.25, 0.6],
    rot: [-0.18, -0.3, -0.05],
    speed: 1.8,
  },
  {
    project: "collegeindino",
    label: "MeraIPU · 9k+ users",
    tile: { tone: "sage", src: "/logos/meraipu.png", size: 0.56 },
    pos: [-2.0, 1.1, -0.7],
    mpos: [-1.7, 1.35, -0.4],
    rot: [-0.15, 0.32, 0.05],
    speed: 1.7,
  },
];

function Scene({ compact }: { compact: boolean }) {
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 6, 5]} intensity={1.2} />
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={2.2} position={[0, 5, -6]} scale={[12, 4, 1]} color="#fff7ec" />
        <Lightformer form="rect" intensity={1.4} position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} color="#ffe4ef" />
        <Lightformer form="rect" intensity={1.4} position={[6, 1, 2]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} color="#e2f3ff" />
        <Lightformer form="circle" intensity={1.2} position={[0, -4, 3]} scale={3} color="#fdf6e3" />
      </Environment>

      <PresentationControls global snap polar={[-0.15, 0.25]} azimuth={[-0.5, 0.5]} speed={1.2}>
        <group position={[0, -0.05, 0]} scale={compact ? 1.08 : 1}>
          <AnmolAI />
          {items.map((it) => (
            <Hoverable
              key={it.label}
              project={it.project}
              label={it.label}
              position={compact ? it.mpos : it.pos}
              rotation={it.rot}
              floatSpeed={it.speed}
            >
              <LogoTile {...it.tile} />
            </Hoverable>
          ))}
        </group>
      </PresentationControls>

      {/* Rendered once: a soft ground shadow without re-rendering the scene every frame. */}
      <ContactShadows frames={1} resolution={256} position={[0, compact ? -2.0 : -1.75, 0]} opacity={0.28} scale={14} blur={2.8} far={4} color="#4a4030" />
    </>
  );
}

export default function HeroScene({ compact = false, active = true }: { compact?: boolean; active?: boolean }) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.4, 8.2], fov: compact ? 50 : 34 }}
      gl={{ antialias: !compact, alpha: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping }}
      style={{ position: "absolute", inset: 0, background: "transparent" }}
    >
      <Suspense fallback={null}>
        <Scene compact={compact} />
      </Suspense>
    </Canvas>
  );
}

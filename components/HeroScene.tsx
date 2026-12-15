"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Environment,
  Float,
  Html,
  Lightformer,
  PresentationControls,
} from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { setState, voiceLevel } from "@/lib/store";
import { scrollToProject } from "@/lib/scroll";

const isDark = () =>
  typeof document !== "undefined" && document.documentElement.dataset.theme === "dark";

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

/* ---------------- the solar system ---------------- */
// Anmol.ai is the sun. The projects orbit it in order: CollegeInDino,
// MeraIPU, CrackNonTech, GO24 and Valkyrie. Each planet
// is striped in its brand's colours; inner planets orbit faster.
type Body = {
  id: string;
  project: string; // case study to open on click
  name: string;
  ink: string | "cnt"; // label colour, or CrackNonTech's gradient
  split?: [string, string, string]; // two-tone label: first part, its colour, rest
  note: string; // shown on hover
  bands: string[]; // surface colours, pole to pole
  size: number;
  orbit: number; // distance from what it circles
  speed: number; // radians per second
  phase: number;
  ring?: string; // a Saturn-style ring in this colour
  moons?: Body[];
};

// Two layouts: wide and gently tilted on desktop, rounder and more
// top-down on phones. R is each planet's distance from the sun, in order.
type Layout = { R: number[]; moonR: number; size: number; K: number; tilt: number; lift: number; bot: number };
const WIDE: Layout = { R: [2.1, 3.1, 4.1, 5.1, 6.1], moonR: 0.62, size: 1.25, K: 0.45, tilt: 0.42, lift: 0.1, bot: 1 };
const TALL: Layout = { R: [1.3, 1.8, 2.3, 2.8, 3.3], moonR: 0.36, size: 0.9, K: 0.8, tilt: 0.8, lift: 0.1, bot: 0.8 };

const SYSTEM: Body[] = [
  {
    id: "collegeindino",
    project: "collegeindino",
    name: "CollegeInDino",
    ink: "#ffffff",
    note: "10k+ learners",
    bands: ["#3f0000", "#7d0000", "#a3120f", "#e9e1d8", "#a3120f", "#7d0000", "#3f0000"],
    size: 0.24,
    orbit: 1.8,
    speed: 0.32,
    phase: 0.6,
  },
  {
    id: "meraipu",
    project: "collegeindino",
    name: "MeraIPU",
    ink: "#ffffff",
    split: ["Mera", "#f47b2a", "IPU"],
    note: "9k+ users",
    bands: ["#1c0505", "#4a1210", "#f47b2a", "#ffb27a", "#f47b2a", "#4a1210", "#1c0505"],
    size: 0.3,
    orbit: 2.5,
    speed: 0.195,
    phase: 2.5,
  },
  {
    id: "cracknontech",
    project: "o-paper",
    name: "CrackNonTech",
    ink: "cnt",
    note: "1,000+ users onboarded",
    bands: ["#0f6e60", "#19b39b", "#3b82f6", "#7c5cf6", "#3b82f6", "#19b39b", "#0f6e60"],
    size: 0.32,
    orbit: 3.25,
    speed: 0.132,
    phase: 4.3,
  },
  {
    id: "go24",
    project: "go24",
    name: "GO24",
    ink: "#ffffff",
    split: ["GO", "#ffffff", "24"],
    note: "17 SKUs",
    bands: ["#0e0e10", "#26272b", "#c6dd3a", "#2b2c30", "#9fb52a", "#1a1b1e", "#0e0e10"],
    size: 0.4,
    orbit: 3.95,
    speed: 0.098,
    phase: 5.6,
    ring: "#c6dd3a",
  },
  {
    id: "valkyrie",
    project: "valkyrie",
    name: "Valkyrie",
    ink: "#c9c0ff",
    note: "Chromium browser",
    bands: ["#2a1a7a", "#5b3fd6", "#8f84ff", "#d9d3ff", "#8f84ff", "#5b3fd6", "#2a1a7a"],
    size: 0.27,
    orbit: 4.6,
    speed: 0.075,
    phase: 1.4,
  },
];

// A banded, gas-giant surface in the brand's colours. Seeded so every visit
// draws the same planet.
function planetTexture(bands: string[], seed: number) {
  const W = 512;
  const H = 256;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  bands.forEach((col, i) => g.addColorStop(i / (bands.length - 1), col));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  let s = Math.floor(seed * 1e4) || 7;
  const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 70; i++) {
    const y = rand() * H;
    const h = 1 + rand() * 5;
    const amp = 2 + rand() * 6;
    const f = 1 + Math.floor(rand() * 3);
    ctx.fillStyle = rand() > 0.5 ? `rgba(255,255,255,${0.03 + rand() * 0.08})` : `rgba(0,0,0,${0.04 + rand() * 0.1})`;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= W; x += 16) ctx.lineTo(x, y + Math.sin((x / W) * Math.PI * 2 * f + i) * amp);
    for (let x = W; x >= 0; x -= 16) ctx.lineTo(x, y + h + Math.sin((x / W) * Math.PI * 2 * f + i) * amp);
    ctx.closePath();
    ctx.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function OrbitPath({ r, k }: { r: number; k: number }) {
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  const dark = useRef<boolean | null>(null);
  useFrame(() => {
    const d = isDark();
    if (!mat.current || d === dark.current) return;
    dark.current = d;
    mat.current.color.set(d ? "#ffffff" : "#1d1d1f");
    mat.current.opacity = d ? 0.16 : 0.18;
  });
  return (
    <group scale={[1, 1, k]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[r, 0.006, 6, 220]} />
        <meshBasicMaterial ref={mat} transparent opacity={0.16} depthWrite={false} />
      </mesh>
    </group>
  );
}

function PlanetLabel({ b, hover, moon }: { b: Body; hover: boolean; moon?: boolean }) {
  return (
    <div className={`planet-label ${hover ? "is-on" : ""} ${moon ? "is-moon" : ""}`}>
      <span className="pl-name">
        {b.split ? (
          <>
            <span style={{ color: b.split[1] }}>{b.split[0]}</span>
            <span style={{ color: b.id === "go24" ? "#c6dd3a" : "#ffffff" }}>{b.split[2]}</span>
          </>
        ) : b.ink === "cnt" ? (
          <span className="pl-grad">{b.name}</span>
        ) : (
          <span style={{ color: b.ink }}>{b.name}</span>
        )}
      </span>
      <span className="pl-note">{b.note}</span>
    </div>
  );
}

function Planet({ b, orbit, L, moon = false }: { b: Body; orbit: number; L: Layout; moon?: boolean }) {
  const size = b.size * L.size;
  const pos = useRef<THREE.Group>(null);
  const grow = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Mesh>(null);
  const [hover, setHover] = useState(false);
  const tex = useMemo(() => planetTexture(b.bands, b.orbit + b.size), [b]);
  useEffect(() => () => tex.dispose(), [tex]);
  const target = useMemo(() => new THREE.Vector3(1, 1, 1), []);
  const pace = useMemo(() => (reducedMotion() ? 0.2 : 1), []);

  useFrame((state, dt) => {
    const a = b.phase + state.clock.elapsedTime * b.speed * pace;
    pos.current?.position.set(Math.cos(a) * orbit, 0, Math.sin(a) * orbit * L.K);
    if (spin.current) spin.current.rotation.y += dt * 0.35 * pace;
    if (grow.current) {
      target.setScalar(hover ? 1.15 : 1);
      grow.current.scale.lerp(target, 0.15);
    }
  });

  return (
    <group ref={pos}>
      <group ref={grow}>
        <mesh
          ref={spin}
          rotation={[0, 0, 0.18]}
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
            scrollToProject(b.project);
          }}
        >
          <sphereGeometry args={[size, 48, 32]} />
          <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={0.18} roughness={0.55} metalness={0.05} />
        </mesh>
        {b.ring ? (
          <mesh rotation={[-Math.PI / 2 + 0.38, 0, 0.25]}>
            <ringGeometry args={[size * 1.35, size * 1.95, 96]} />
            <meshStandardMaterial color={b.ring} emissive={b.ring} emissiveIntensity={0.3} transparent opacity={0.55} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        ) : null}
      </group>

      {b.moons?.map((m) => (
        <group key={m.id}>
          <OrbitPath r={L.moonR} k={L.K} />
          <Planet b={m} orbit={L.moonR} L={L} moon />
        </group>
      ))}

      <Html center wrapperClass="r3f-label" style={{ pointerEvents: "none" }} position={[0, -(size + (moon ? 0.12 : 0.2)), 0]} zIndexRange={[10, 0]}>
        <PlanetLabel b={b} hover={hover} moon={moon} />
      </Html>
    </group>
  );
}

function Scene({ compact }: { compact: boolean }) {
  const L = compact ? TALL : WIDE;
  // Shrink the whole system on narrow screens so GO24 and its ring stay in frame.
  const vw = useThree((st) => st.viewport.width);
  const reach = L.R[L.R.length - 1] + 0.5 * L.size * 1.95;
  const fit = Math.min(1, (vw / 2) * 0.94 / reach);

  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[4, 6, 5]} intensity={0.8} />
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={2.2} position={[0, 5, -6]} scale={[12, 4, 1]} color="#fff7ec" />
        <Lightformer form="rect" intensity={1.4} position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} color="#ffe4ef" />
        <Lightformer form="rect" intensity={1.4} position={[6, 1, 2]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} color="#e2f3ff" />
        <Lightformer form="circle" intensity={1.2} position={[0, -4, 3]} scale={3} color="#fdf6e3" />
      </Environment>

      <PresentationControls global snap polar={[-0.15, 0.25]} azimuth={[-0.5, 0.5]} speed={1.2}>
        <group position={[0, L.lift - 0.05, 0]}>
          {/* the sun: Anmol.ai, which also lights its planets */}
          <group scale={L.bot}>
            <AnmolAI />
          </group>
          <pointLight position={[0, 0.05, 0]} intensity={30} color="#efe9ff" />

          <group rotation={[L.tilt, 0, 0]} scale={fit}>
            {SYSTEM.map((b, i) => (
              <group key={b.id}>
                <OrbitPath r={L.R[i]} k={L.K} />
                <Planet b={b} orbit={L.R[i]} L={L} />
              </group>
            ))}
          </group>
        </group>
      </PresentationControls>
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

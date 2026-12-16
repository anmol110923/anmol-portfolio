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
import { scrollToId, scrollToProject } from "@/lib/scroll";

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

/* ---------------- the badge ring ---------------- */
// Every company and project as a glossy 3D app-icon badge, circling
// Anmol.ai on a slow turntable. Hover lifts a badge and names it; click
// jumps to its case study, or to the experience section.
type Badge = {
  id: string;
  name: string;
  note: string;
  bg: string; // badge colour, also its edges
  logo: string; // file, or "valkyrie" for the drawn V mark
  fit: "cover" | "contain"; // cover: the logo has its own background
  pad?: number; // inset for contain, as a share of the badge
  go: () => void;
};

const BADGES: Badge[] = [
  { id: "go24", name: "GO24", note: "Associate Product Manager", bg: "#0c0c0e", logo: "/logos/go24.png", fit: "contain", pad: 0.15, go: () => scrollToProject("go24") },
  { id: "drdo", name: "DRDO", note: "Research Intern", bg: "#ffffff", logo: "/logos/drdo.png", fit: "contain", pad: 0.1, go: () => scrollToId("experience") },
  { id: "meraipu", name: "MeraIPU", note: "9,000+ students", bg: "#1c0505", logo: "/logos/meraipu.png", fit: "cover", go: () => scrollToProject("collegeindino") },
  { id: "cracknontech", name: "CrackNonTech", note: "1,000+ users onboarded", bg: "#0f1016", logo: "/logos/cracknontech.png", fit: "contain", pad: 0.2, go: () => scrollToProject("o-paper") },
  { id: "collegeindino", name: "CollegeInDino", note: "10k+ learners", bg: "#7d0000", logo: "/logos/collegeindino.png", fit: "cover", go: () => scrollToProject("collegeindino") },
  { id: "nextup", name: "NextUp Robotics", note: "Data Analyst Intern", bg: "#ffffff", logo: "/logos/nextup.svg", fit: "contain", pad: 0.12, go: () => scrollToId("experience") },
  { id: "valkyrie", name: "Valkyrie", note: "Chromium browser", bg: "#4b33c9", logo: "valkyrie", fit: "contain", pad: 0.24, go: () => scrollToProject("valkyrie") },
];

// Wide, shallow ring on desktop; tighter and smaller on phones.
type Ring = { rx: number; rz: number; drop: number; size: number; bot: number; lift: number };
const WIDE: Ring = { rx: 5.6, rz: 2.4, drop: 0.95, size: 1.05, bot: 1.05, lift: 0.1 };
const TALL: Ring = { rx: 2.6, rz: 1.5, drop: 0.78, size: 0.7, bot: 0.8, lift: 0.05 };

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Valkyrie has no logo file yet: its white "V" mark.
function valkyrieMark() {
  const s = 256;
  const c = document.createElement("canvas");
  c.width = c.height = s;
  const x = c.getContext("2d")!;
  const cx = s / 2, cy = s / 2, k = s * 0.42;
  x.fillStyle = "#ffffff";
  x.beginPath();
  x.moveTo(cx - k, cy - k * 0.8);
  x.lineTo(cx - k * 0.42, cy - k * 0.8);
  x.lineTo(cx, cy + k * 0.3);
  x.lineTo(cx + k * 0.42, cy - k * 0.8);
  x.lineTo(cx + k, cy - k * 0.8);
  x.lineTo(cx + k * 0.17, cy + k * 0.95);
  x.lineTo(cx - k * 0.17, cy + k * 0.95);
  x.closePath();
  x.fill();
  return c;
}

const TEX = 512;
const CORNER = 0.23; // corner radius, as a share of the badge face

function roundRect(x: CanvasRenderingContext2D, s: number, r: number) {
  x.beginPath();
  x.moveTo(r, 0);
  x.arcTo(s, 0, s, s, r);
  x.arcTo(s, s, 0, s, r);
  x.arcTo(0, s, 0, 0, r);
  x.arcTo(0, 0, s, 0, r);
  x.closePath();
}

// The badge face: colour, logo, then an app-icon gloss (a soft highlight on
// the top half and a hairline rim) so every logo sits on the same material.
function paintFace(c: HTMLCanvasElement, b: Badge, img: CanvasImageSource | null, iw = 1, ih = 1) {
  const x = c.getContext("2d")!;
  const s = TEX;
  x.clearRect(0, 0, s, s);
  x.save();
  roundRect(x, s, s * CORNER);
  x.clip();
  if (b.id === "valkyrie") {
    const g = x.createLinearGradient(0, 0, s, s);
    g.addColorStop(0, "#8b74ff");
    g.addColorStop(1, "#3a22b0");
    x.fillStyle = g;
  } else {
    x.fillStyle = b.bg;
  }
  x.fillRect(0, 0, s, s);
  if (img) {
    if (b.fit === "cover") {
      const k = Math.max(s / iw, s / ih);
      x.drawImage(img, (s - iw * k) / 2, (s - ih * k) / 2, iw * k, ih * k);
    } else {
      const box = s * (1 - 2 * (b.pad ?? 0.15));
      const k = Math.min(box / iw, box / ih);
      x.drawImage(img, (s - iw * k) / 2, (s - ih * k) / 2, iw * k, ih * k);
    }
  }
  const hi = x.createLinearGradient(0, 0, 0, s);
  hi.addColorStop(0, "rgba(255,255,255,0.30)");
  hi.addColorStop(0.42, "rgba(255,255,255,0.04)");
  hi.addColorStop(0.5, "rgba(255,255,255,0)");
  hi.addColorStop(1, "rgba(0,0,0,0.16)");
  x.fillStyle = hi;
  x.fillRect(0, 0, s, s);
  x.restore();
  roundRect(x, s, s * CORNER);
  x.lineWidth = 6;
  x.strokeStyle = "rgba(255,255,255,0.22)";
  x.stroke();
}

// One shared bevelled slab: a rounded square extruded with soft edges.
function slabGeometry(size: number) {
  const bev = size * 0.05;
  const h = size / 2 - bev;
  const r = size * CORNER - bev * 0.5;
  const sh = new THREE.Shape();
  sh.moveTo(-h + r, -h);
  sh.lineTo(h - r, -h);
  sh.quadraticCurveTo(h, -h, h, -h + r);
  sh.lineTo(h, h - r);
  sh.quadraticCurveTo(h, h, h - r, h);
  sh.lineTo(-h + r, h);
  sh.quadraticCurveTo(-h, h, -h, h - r);
  sh.lineTo(-h, -h + r);
  sh.quadraticCurveTo(-h, -h, -h + r, -h);
  const depth = size * 0.1;
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 5, curveSegments: 10 });
  g.translate(0, 0, -depth / 2);
  return { geo: g, front: depth / 2 + bev, face: 2 * h };
}

function BadgeLabel({ b, on }: { b: Badge; on: boolean }) {
  return (
    <div className={`badge-label ${on ? "is-on" : ""}`}>
      <span className="bl-name">{b.name}</span>
      <span className="bl-note">{b.note}</span>
    </div>
  );
}

function BadgeTile({ b, i, n, R, spin, hovered, setHovered }: {
  b: Badge; i: number; n: number; R: Ring;
  spin: React.MutableRefObject<number>;
  hovered: string | null; setHovered: (id: string | null) => void;
}) {
  const root = useRef<THREE.Group>(null);
  const tilt = useRef<THREE.Group>(null);
  const on = hovered === b.id;
  const { geo, front, face } = useMemo(() => slabGeometry(R.size), [R.size]);
  const canvas = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = TEX;
    paintFace(c, b, null);
    return c;
  }, [b]);
  const tex = useMemo(() => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [canvas]);
  useEffect(() => () => { tex.dispose(); geo.dispose(); }, [tex, geo]);

  // Paint the logo on once it has loaded.
  useEffect(() => {
    if (b.logo === "valkyrie") {
      const m = valkyrieMark();
      paintFace(canvas, b, m, m.width, m.height);
      tex.needsUpdate = true;
      return;
    }
    let live = true;
    const img = new Image();
    img.onload = () => {
      if (!live) return;
      paintFace(canvas, b, img, img.naturalWidth || 256, img.naturalHeight || 256);
      tex.needsUpdate = true;
    };
    img.src = b.logo;
    return () => { live = false; };
  }, [b, canvas, tex]);

  const base = (i / n) * Math.PI * 2;
  const grow = useMemo(() => new THREE.Vector3(1, 1, 1), []);
  const edge = useMemo(() => new THREE.Color(b.bg).multiplyScalar(b.bg === "#ffffff" ? 0.86 : 0.8), [b.bg]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const a = base + spin.current;
    const c = Math.cos(a);
    const s = Math.sin(a);
    root.current?.position.set(s * R.rx, -c * R.drop + Math.sin(t * 0.9 + i * 1.7) * 0.05, c * R.rz);
    if (tilt.current) {
      // Turn with the ring so the sides show their depth, but never so far
      // that a logo goes unreadable.
      tilt.current.rotation.y = s * 0.42;
      tilt.current.rotation.x = -0.06 + Math.sin(t * 0.7 + i) * 0.04;
      grow.setScalar(on ? 1.16 : 1);
      tilt.current.scale.lerp(grow, 0.15);
    }
  });

  return (
    <group ref={root}>
      <group
        ref={tilt}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(b.id); document.body.style.cursor = "pointer"; }}
        onPointerOut={() => { setHovered(null); document.body.style.cursor = ""; }}
        onClick={(e) => { e.stopPropagation(); b.go(); }}
      >
        <mesh geometry={geo}>
          <meshPhysicalMaterial color={edge} roughness={0.32} metalness={0.15} clearcoat={1} clearcoatRoughness={0.12} />
        </mesh>
        <mesh position={[0, 0, front + 0.002]}>
          <planeGeometry args={[face, face]} />
          <meshPhysicalMaterial map={tex} transparent alphaTest={0.02} roughness={0.35} clearcoat={1} clearcoatRoughness={0.06} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.28} />
        </mesh>
      </group>
      <Html center wrapperClass="r3f-label" style={{ pointerEvents: "none" }} position={[0, -(R.size * 0.5 + 0.22), 0]} zIndexRange={[10, 0]}>
        <BadgeLabel b={b} on={on} />
      </Html>
    </group>
  );
}

function BadgeRing({ R }: { R: Ring }) {
  const spin = useRef(0);
  const [hovered, setHovered] = useState<string | null>(null);
  const pace = useMemo(() => (reducedMotion() ? 0 : 1), []);
  useFrame((_, dt) => {
    // The ring stops while a badge is hovered, so it is easy to click.
    if (!hovered) spin.current += Math.min(dt, 0.05) * 0.16 * pace;
  });
  return (
    <>
      {BADGES.map((b, i) => (
        <BadgeTile key={b.id} b={b} i={i} n={BADGES.length} R={R} spin={spin} hovered={hovered} setHovered={setHovered} />
      ))}
    </>
  );
}

function Scene({ compact }: { compact: boolean }) {
  const R = compact ? TALL : WIDE;
  // Shrink the ring on narrow screens so the side badges stay in frame.
  const vw = useThree((st) => st.viewport.width);
  const reach = R.rx + R.size * 0.7;
  const fit = Math.min(1, ((vw / 2) * 0.94) / reach);

  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[4, 6, 5]} intensity={0.8} />
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={2.2} position={[0, 5, -6]} scale={[12, 4, 1]} color="#f4f6ff" />
        <Lightformer form="rect" intensity={1.4} position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} color="#dfe6ff" />
        <Lightformer form="rect" intensity={1.6} position={[6, 1, 2]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} color="#5b7bff" />
        <Lightformer form="circle" intensity={1.2} position={[0, -4, 3]} scale={3} color="#ffffff" />
      </Environment>

      <PresentationControls global snap polar={[-0.15, 0.25]} azimuth={[-0.5, 0.5]} speed={1.2}>
        <group position={[0, R.lift, 0]}>
          <group scale={R.bot}>
            <AnmolAI />
          </group>
          <group scale={fit}>
            <BadgeRing R={R} />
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

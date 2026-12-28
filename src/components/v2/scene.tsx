"use client";
import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { useScene, type Scene } from "./stage";
import { Database, Phone, Server, WebScreen } from "./objects";

/** One picture for each project: on the computer or on the phone, not both. Files are in public/assets/v2. */
export const PHONE_SCREENS: string[] = [];
export const WEB_SCREENS = ["gearloop", "eventify", "camera"];
const BACKEND = ["eventify", "camera"];

// x, y, z, then turn around x, y, z, then size
type Pose = readonly [number, number, number, number, number, number, number];
type Part = "web" | "phone" | "server" | "db";
type Layout = Record<Part, Pose> & { root: readonly [number, number, number] };
const PARTS: Part[] = ["web", "phone", "server", "db"];
const away = (x: number, y: number): Pose => [x, y, -1, 0.4, 0, 0, 0.0001];
const NO_PHONE = !PHONE_SCREENS.length;

/** `half` is half the width of the view. The view is always 8 units high. */
function layout({ mode, project }: Pick<Scene, "mode" | "project">, half: number, narrow: boolean): Layout {
  if (mode === "gather" || mode === "contact") {
    const tall = half < 3.2;
    // The contact section has its text in the bottom half, so the objects move up.
    const up = mode === "contact";
    return tall ? {
      web: NO_PHONE ? [0, 0.72, -0.6, 0.06, 0.3, -0.03, 0.86] : [-0.15, 1.45, -0.9, 0.06, 0.32, -0.03, 0.86], phone: NO_PHONE ? away(0.8, 0) : [0.8, 0.05, 1, 0.04, -0.4, 0.06, 0.92],
      server: [-1.15, -1.25, 0.5, 0.42, 0.55, 0, NO_PHONE ? 0.4 : 0.5], db: [NO_PHONE ? 1.3 : 1.55, NO_PHONE ? -1.2 : -2.1, 0.2, 0.5, 0, -0.12, 0.42],
      root: up ? [0, 1.85, Math.min(0.72, half / 2.7)] : [0, 0.85, Math.min(0.9, half / 2.6)],
    } : {
      web: NO_PHONE ? [0, 0.6, -0.4, 0.05, 0.28, -0.03, 1.26] : [-1.25, 0.65, -0.8, 0.05, 0.34, -0.03, 1.08], phone: NO_PHONE ? away(2, 0) : [2, 0.05, 1.1, 0.03, -0.42, 0.07, 1.08],
      server: [-5.1, -0.55, -0.6, 0.42, 0.6, 0.04, 0.86], db: [5.1, 0.35, -0.8, 0.5, 0, -0.14, 0.88],
      root: up ? [0, 1.65, Math.min(0.74, half / 7.6)] : [0, 0.42, Math.min(0.88, half / 7)],
    };
  }
  if (mode !== "project") {
    const at = mode === "screens" ? 0 : mode === "server" ? 1 : 2;
    const gap = narrow ? 8 : 5.6;
    const y = (row: number) => (at - row) * gap;
    return {
      web: NO_PHONE ? [0, y(0) + 0.2, 0, 0.06, -0.34, 0, 1.2] : [-0.75, y(0) + 0.3, -0.7, 0.06, 0.36, 0, 0.98], phone: NO_PHONE ? away(1.75, y(0)) : [1.75, y(0) - 0.25, 1, 0.04, -0.34, 0.05, 1],
      server: [0, y(1), 0, 0.45, -0.6, 0, 1.2], db: [0, y(2), 0, 0.5, 0, 0, 1.25],
      root: narrow ? [0, 1.75, Math.min(0.62, half / 3.1)] : [half * 0.47, 0, Math.min(0.92, half / 6.2)],
    };
  }
  const id = project ?? "";
  const hasPhone = PHONE_SCREENS.includes(id), hasWeb = WEB_SCREENS.includes(id), backend = BACKEND.includes(id);
  const root = narrow ? [0, 1.7, Math.min(0.6, half / 3.2)] as const : [half * 0.47, 0, Math.min(0.95, half / 6.3)] as const;
  if (id === "eventify") return {
    web: [-0.1, 1.15, -0.9, 0.05, -0.34, 0.02, 1], phone: away(3, 0),
    server: [-1.05, -1.9, 0.7, 0.42, -0.5, 0, 0.78], db: [2, -1.75, 0.6, 0.5, 0, 0, 0.72], root,
  };
  return {
    web: hasWeb ? (hasPhone ? [-0.45, 0.6, -0.8, 0.05, -0.36, 0.02, 1.08] : [0, 0.5, 0, 0.04, -0.4, 0.02, 1.22]) : away(-2, 0),
    phone: hasPhone ? (hasWeb ? [1.8, -0.35, 1, 0.02, -0.5, 0.05, 1.02] : [0, 0.1, 0.4, 0.03, -0.46, 0.06, 1.72]) : away(2, 0),
    server: backend ? [-1.9, -2.6, 0.7, 0.42, 0.5, 0, 0.46] : away(-1.9, -2.6),
    db: backend ? [hasPhone && hasWeb ? 0.1 : 2, -2.75, 0.9, 0.5, 0, 0, 0.4] : away(1.8, -2.7),
    root,
  };
}

const ROUTES: [Part, Part][] = [["phone", "server"], ["web", "server"], ["server", "db"]];
const BEADS = 9;
const SHADOW: Record<Part, [number, number]> = { web: [6.6, 5], phone: [3.1, 5.2], server: [5.6, 4.6], db: [4.4, 4.2] };

/** A soft dark spot, used behind each object as its shadow. */
function shadowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const context = canvas.getContext("2d")!;
  const gradient = context.createRadialGradient(64, 64, 6, 64, 64, 64);
  gradient.addColorStop(0, "rgba(14,16,36,0.5)");
  gradient.addColorStop(0.45, "rgba(14,16,36,0.24)");
  gradient.addColorStop(1, "rgba(14,16,36,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

function Rig() {
  const { mode, project } = useScene();
  const { size, gl, scene: world } = useThree();
  const half = 4 * size.width / size.height;
  // Below 1024px the text sits under the 3D, not beside it. Same breakpoint as `lg:` in page.tsx.
  const narrow = size.width < 1024;
  const target = useMemo(() => layout({ mode, project }, half, narrow), [mode, project, half, narrow]);

  const phones = useLoader(THREE.TextureLoader, PHONE_SCREENS.map((id) => `/assets/v2/${id}-phone.webp`));
  const webs = useLoader(THREE.TextureLoader, WEB_SCREENS.map((id) => `/assets/v2/${id}-web.webp`));
  const [shown, setShown] = useState({ phone: 0, web: 0 });

  useEffect(() => {
    for (const texture of [...phones, ...webs]) {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 8;
      texture.needsUpdate = true;
    }
  }, [phones, webs]);

  useEffect(() => {
    const generator = new THREE.PMREMGenerator(gl);
    const environment = generator.fromScene(new RoomEnvironment(), 0.04);
    // eslint-disable-next-line react-hooks/immutability -- three.js scene
    world.environment = environment.texture;
    world.environmentIntensity = 0.42;
    return () => { world.environment = null; environment.dispose(); generator.dispose(); };
  }, [gl, world]);

  // A device with a new project turns all the way round and changes picture while it faces away.
  const turn = useRef({ phone: { now: 0, to: 0 }, web: { now: 0, to: 0 } });
  const wanted = useMemo(() => {
    const id = project ?? "gearloop";
    return { phone: PHONE_SCREENS.indexOf(id), web: WEB_SCREENS.indexOf(id) };
  }, [project]);
  const settled = useRef({ phone: 0, web: 0 });
  useEffect(() => {
    for (const part of ["phone", "web"] as const) {
      if (wanted[part] >= 0 && wanted[part] !== settled.current[part]) {
        settled.current[part] = wanted[part];
        turn.current[part].to += Math.PI * 2;
      }
    }
  }, [wanted]);

  const root = useRef<THREE.Group>(null);
  const web = useRef<THREE.Group>(null), phone = useRef<THREE.Group>(null), server = useRef<THREE.Group>(null), db = useRef<THREE.Group>(null);
  const refs = useMemo<Record<Part, RefObject<THREE.Group | null>>>(() => ({ web, phone, server, db }), []);
  const beads = useRef<THREE.InstancedMesh>(null);
  const shadows = useRef<(THREE.Sprite | null)[]>([]);
  const shadowMap = useMemo(() => shadowTexture(), []);
  useEffect(() => () => shadowMap.dispose(), [shadowMap]);
  const started = useRef(0);
  const pointer = useRef({ x: 0, y: 0, yaw: 0, speed: 0, down: false, last: 0 });

  useEffect(() => {
    const p = pointer.current;
    const move = (event: PointerEvent) => {
      if (event.pointerType === "mouse") {
        p.x = event.clientX / window.innerWidth - 0.5;
        p.y = event.clientY / window.innerHeight - 0.5;
      }
      if (!p.down) return;
      p.speed = (event.clientX - p.last) * 0.0075;
      p.yaw += p.speed;
      p.last = event.clientX;
    };
    const down = (event: PointerEvent) => {
      if ((event.target as Element).closest("a, button, [data-text]")) return;
      p.down = true; p.last = event.clientX; p.speed = 0;
      if (event.pointerType === "mouse") document.documentElement.classList.add("v2-dragging");
    };
    const up = () => { p.down = false; document.documentElement.classList.remove("v2-dragging"); };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      up();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, []);

  const tools = useMemo(() => ({ a: new THREE.Vector3(), b: new THREE.Vector3(), mid: new THREE.Vector3(), matrix: new THREE.Matrix4(), curve: new THREE.QuadraticBezierCurve3() }), []);

  useFrame(({ clock }, delta) => {
    const group = root.current;
    if (!group) return;
    const dt = Math.min(delta, 0.05);
    const time = clock.elapsedTime;
    const damp = THREE.MathUtils.damp;
    if (!started.current) {
      // Start small and spread out, then gather.
      started.current = 1;
      group.position.set(target.root[0], target.root[1], 0);
      group.scale.setScalar(target.root[2]);
      for (const part of PARTS) {
        const [x, y, z, rx, ry, rz] = target[part];
        refs[part].current?.position.set(x * 1.9, y - 5, z);
        refs[part].current?.rotation.set(rx, ry + 2.4, rz);
        refs[part].current?.scale.setScalar(0.4);
      }
    }
    const p = pointer.current;
    if (!p.down) {
      p.yaw += p.speed; p.speed *= Math.exp(-4 * dt);
      p.yaw = damp(p.yaw, 0, 1.4, dt);
    }
    group.position.x = damp(group.position.x, target.root[0], 4, dt);
    group.position.y = damp(group.position.y, target.root[1], 4, dt);
    group.scale.setScalar(damp(group.scale.x, target.root[2], 4, dt));
    group.rotation.y = damp(group.rotation.y, p.x * 0.28 + p.yaw, 8, dt);
    group.rotation.x = damp(group.rotation.x, p.y * 0.16, 5, dt);

    PARTS.forEach((part, index) => {
      const object = refs[part].current;
      if (!object) return;
      const [x, y, z, rx, ry, rz, scale] = target[part];
      const speed = 3.4 - index * 0.25;
      const float = Math.sin(time * 0.9 + index * 1.7);
      object.position.x = damp(object.position.x, x, speed, dt);
      object.position.y = damp(object.position.y, y + float * 0.09, speed, dt);
      object.position.z = damp(object.position.z, z, speed, dt);
      let spin = 0;
      if (part === "phone" || part === "web") {
        const state = turn.current[part];
        const before = state.now;
        state.now = damp(state.now, state.to, 3.2, dt);
        const back = state.to - Math.PI;
        if (before < back && state.now >= back) setShown((old) => ({ ...old, [part]: settled.current[part] }));
        spin = state.now;
      } else if (part === "db") spin = time * 0.35;
      object.rotation.x = damp(object.rotation.x, rx, speed, dt);
      object.userData.yaw = damp(object.userData.yaw ?? ry + 2.4, ry + float * 0.035, speed, dt);
      object.rotation.y = object.userData.yaw + spin;
      object.rotation.z = damp(object.rotation.z, rz, speed, dt);
      object.scale.setScalar(damp(object.scale.x, scale, speed + 0.6, dt));
      object.visible = object.scale.x > 0.02;
      const shadow = shadows.current[index];
      if (shadow) {
        const size = object.scale.x;
        shadow.visible = object.visible;
        shadow.position.set(object.position.x + 0.3 * size, object.position.y - 0.75 * size, object.position.z - 1.9 * size);
        shadow.scale.set(SHADOW[part][0] * size, SHADOW[part][1] * size, 1);
      }
    });

    // Data moving between the objects.
    const mesh = beads.current;
    if (!mesh) return;
    ROUTES.forEach(([from, to], route) => {
      const start = refs[from].current!, end = refs[to].current!;
      const strength = Math.min(1, Math.min(start.scale.x, end.scale.x) * 1.8);
      tools.a.copy(start.position); tools.b.copy(end.position);
      tools.mid.addVectors(tools.a, tools.b).multiplyScalar(0.5);
      tools.mid.z += 1.5; tools.mid.y -= 0.7;
      tools.curve.v0 = tools.a; tools.curve.v1 = tools.mid; tools.curve.v2 = tools.b;
      for (let i = 0; i < BEADS; i++) {
        const t = (i / BEADS + time * 0.16) % 1;
        const point = tools.curve.getPoint(t);
        const s = strength < 0.15 ? 0.0001 : Math.sin(t * Math.PI) * strength;
        tools.matrix.makeScale(s, s, s).setPosition(point);
        mesh.setMatrixAt(route * BEADS + i, tools.matrix);
      }
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <group ref={root}>
      {PARTS.map((part, index) => (
        <sprite key={part} ref={(sprite) => { shadows.current[index] = sprite; }} renderOrder={-1}>
          <spriteMaterial map={shadowMap} depthWrite={false} transparent toneMapped={false} />
        </sprite>
      ))}
      <group ref={web}><WebScreen map={webs[shown.web]} /></group>
      <group ref={phone}>{phones[shown.phone] && <Phone map={phones[shown.phone]} />}</group>
      <group ref={server}><Server /></group>
      <group ref={db}><Database /></group>
      <instancedMesh ref={beads} args={[undefined, undefined, ROUTES.length * BEADS]} frustumCulled={false}>
        <sphereGeometry args={[0.085, 16, 16]} />
        <meshPhysicalMaterial color="#ff5a36" roughness={0.25} clearcoat={1} />
      </instancedMesh>
    </group>
  );
}

class Guard extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFail(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function V2Scene({ onFail }: { onFail: () => void }) {
  const { covered } = useScene();
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0">
      <Guard onFail={onFail}>
        <Canvas
          frameloop={covered ? "never" : "always"}
          dpr={[1, 1.75]}
          // 8 units of height are visible at the origin.
          camera={{ fov: 28, position: [0, 0, 16.04], near: 1, far: 40 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          onCreated={({ gl }) => gl.domElement.addEventListener("webglcontextlost", onFail, { once: true })}
        >
          <ambientLight intensity={0.35} />
          <directionalLight position={[-5, 8, 7]} intensity={2.4} />
          <directionalLight position={[7, -2, 4]} intensity={0.7} color="#ffd9c7" />
          <Suspense fallback={null}><Rig /></Suspense>
        </Canvas>
      </Guard>
    </div>
  );
}

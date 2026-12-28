"use client";
import { Component, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { EXPERIENCE, LAYERS, SKILLS, type Layer } from "@/data/constants";
import projects from "@/data/projects";
import { config } from "@/data/config";
import { Box, Glow, Night, Smoke, Tube, glass, paint } from "./kit";
import { City, House, Place } from "./places";
import { ride } from "./ride";

/*
 * The camera looks down at the town from a corner, so two directions matter more than x and z:
 *   u = to the right on the screen,  v = towards the viewer (down the screen).
 * The road runs down the screen in a zigzag, with one stop every GAP metres.
 */
const GAP = 35;
const PITCH = 35 * Math.PI / 180;
const SIN = Math.sin(PITCH), COS = Math.cos(PITCH);
const at = (u: number, v: number, y = 0): [number, number, number] => [(u + v) * Math.SQRT1_2, y, (v - u) * Math.SQRT1_2];

// Stops: hero, every project, skills, experience, contact. The last drive is twice as long.
const SKILL_STOP = projects.length + 1;
const JOB_STOP = projects.length + 2;
const LAST = projects.length + 3;
const LAST_CELL = LAST + 1;
/** Position in sections to position in road cells. */
const toCell = (position: number) => position + Math.max(0, position - JOB_STOP);

/* ---------- Road ---------- */

const LEAD = 3;
const ROAD = (() => {
  const step = GAP / Math.SQRT2, corner = 3.4;
  const points = [new THREE.Vector3(-LEAD, 0, 0)];
  for (let i = 0; i < LAST_CELL; i++) {
    points.push(new THREE.Vector3((i + 0.5) * step, 0, i * step), new THREE.Vector3((i + 0.5) * step, 0, (i + 1) * step));
  }
  points.push(new THREE.Vector3(LAST_CELL * step + LEAD, 0, LAST_CELL * step));
  const path = new THREE.CurvePath<THREE.Vector3>();
  let from = points[0];
  for (let i = 1; i < points.length; i++) {
    const to = points[i], next = points[i + 1];
    if (!next) { path.add(new THREE.LineCurve3(from, to)); break; }
    const enter = to.clone().add(from.clone().sub(to).setLength(corner));
    const leave = to.clone().add(next.clone().sub(to).setLength(corner));
    path.add(new THREE.LineCurve3(from, enter));
    path.add(new THREE.QuadraticBezierCurve3(enter, to, leave));
    from = leave;
  }
  const length = path.getLength();
  /** Distance along the road, from 0 to 1, for a position in cells. */
  const share = (cell: number) => (LEAD + (cell / LAST_CELL) * (length - LEAD * 2)) / length;
  const samples = path.getSpacedPoints(Math.round(length));
  return { path, length, share, samples };
})();

function ribbon(width: number, y: number, dash?: number) {
  const step = dash ? dash / 4 : 0.4;
  const count = Math.floor(ROAD.length / step);
  const positions: number[] = [], normals: number[] = [], index: number[] = [];
  const point = new THREE.Vector3();
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    ROAD.path.getPoint(t, point);
    const tangent = ROAD.path.getTangent(Math.min(0.9999, Math.max(0.0001, t)));
    for (const side of [-1, 1]) {
      positions.push(point.x + tangent.z * side * width / 2, y, point.z - tangent.x * side * width / 2);
      normals.push(0, 1, 0);
    }
    if (i < count && (!dash || i % 8 < 4)) {
      const a = i * 2;
      index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geometry.setIndex(index);
  return geometry;
}

const roadPaint = new THREE.MeshLambertMaterial({ color: "#363b5c", side: THREE.DoubleSide });
const linePaint = new THREE.MeshLambertMaterial({ color: "#ffffff", side: THREE.DoubleSide });

function Road() {
  const [kerb, road, line] = useMemo(() => [ribbon(5, 0.02), ribbon(4.3, 0.05), ribbon(0.26, 0.08, 1.5)], []);
  const lamps = useMemo(() => {
    const all: { key: number; place: THREE.Vector3; turn: number }[] = [];
    const count = Math.floor(ROAD.length / 14);
    for (let i = 1; i < count; i++) {
      const t = i / count;
      const point = ROAD.path.getPoint(t), tangent = ROAD.path.getTangent(t);
      const side = i % 2 ? 1 : -1;
      all.push({ key: i, place: new THREE.Vector3(point.x + tangent.z * 3.2 * side, 0, point.z - tangent.x * 3.2 * side), turn: Math.atan2(tangent.x * side, tangent.z * side) });
    }
    return all;
  }, []);
  return (
    <group>
      <mesh geometry={kerb} material={linePaint} receiveShadow />
      <mesh geometry={road} material={roadPaint} receiveShadow />
      <mesh geometry={line} material={linePaint} receiveShadow />
      {lamps.map(({ key, place, turn }) => (
        <group key={key} position={place} rotation-y={turn}>
          <Tube r={0.1} h={4} color="#2a2f55" sides={8} />
          <Box size={[1.5, 0.14, 0.2]} at={[-0.6, 3.95, 0]} color="#2a2f55" /><Box size={[0.75, 0.12, 0.34]} at={[-1.15, 3.84, 0]} material={glass} />
          <Glow at={[-1.6, 0.1, 0]} size={[8, 8]} />
        </group>
      ))}
    </group>
  );
}

/* ---------- Trees and small houses ---------- */

function useScenery() {
  return useMemo(() => {
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const nearRoad = (x: number, z: number, space: number) => ROAD.samples.some((p) => (p.x - x) ** 2 + (p.z - z) ** 2 < space * space);
    // Keep the middle of each stop, the name and the last words free.
    const taken = (u: number, v: number) => {
      if (v < 9) return u > -38 && u < 13 && !(u > -17 && u < -9.5 && v > 0);
      if (v > LAST_CELL * GAP - 9) return u > -11 || v > LAST_CELL * GAP - 2;
      const local = ((v + 11) % GAP) - 11;
      return u > -12 && u < 11 && local > -11 && local < 16;
    };
    const trees: { x: number; z: number; size: number; tone: number }[] = [];
    for (let i = 0; i < LAST_CELL * 60 && trees.length < LAST_CELL * 26; i++) {
      const u = -46 + random() * 76, v = -34 + random() * (LAST_CELL * GAP + 66);
      const [x, , z] = at(u, v);
      if (taken(u, v) || nearRoad(x, z, 4.2) || trees.some((tree) => (tree.x - x) ** 2 + (tree.z - z) ** 2 < 6)) continue;
      trees.push({ x, z, size: 0.75 + random() * 0.75, tone: random() });
    }
    const colors = [["#fff1e4", "#e2482d"], ["#d9e6ff", "#2f6bff"], ["#ffe1ea", "#b0377c"], ["#e3fbef", "#0f8f72"]];
    const houses: { x: number; z: number; colors: string[]; turned: boolean }[] = [];
    for (let i = 1; i < LAST_CELL; i++) {
      for (const [u, v] of [[-19, 13], [-29, 4], [16.5, 14]]) {
        const [x, , z] = at(u + random() * 4 - 2, i * GAP + v + random() * 5);
        if (!nearRoad(x, z, 7)) houses.push({ x, z, colors: colors[Math.floor(random() * colors.length)], turned: random() > 0.5 });
      }
    }
    return { houses, trees: trees.filter((tree) => !houses.some((house) => (house.x - tree.x) ** 2 + (house.z - tree.z) ** 2 < 22)) };
  }, []);
}

const LEAVES = ["#14865f", "#1b9c66", "#0f7360", "#2fae62"].map((color) => new THREE.Color(color));

function Scenery() {
  const { trees, houses } = useScenery();
  const trunks = useRef<THREE.InstancedMesh>(null), crowns = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const matrix = new THREE.Matrix4();
    trees.forEach(({ x, z, size, tone }, i) => {
      const tall = tone > 0.5 ? 1.25 : 0.95;
      trunks.current?.setMatrixAt(i, matrix.makeScale(size, size, size).setPosition(x, 0.6 * size, z));
      crowns.current?.setMatrixAt(i, matrix.makeScale(size, size * tall, size).setPosition(x, (1 + 1.25 * tall) * size, z));
      crowns.current?.setColorAt(i, LEAVES[Math.floor(tone * LEAVES.length)]);
    });
    for (const mesh of [trunks.current, crowns.current]) {
      if (!mesh) continue;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }, [trees]);
  return (
    <group>
      <instancedMesh ref={trunks} args={[undefined, undefined, trees.length]} material={paint("#7a4a35")} castShadow frustumCulled={false}><cylinderGeometry args={[0.18, 0.24, 1.2, 8]} /></instancedMesh>
      <instancedMesh ref={crowns} args={[undefined, undefined, trees.length]} castShadow receiveShadow frustumCulled={false}><icosahedronGeometry args={[1.35, 3]} /><meshLambertMaterial /></instancedMesh>
      {houses.map(({ x, z, colors, turned }) => <group key={`${x}`} position={[x, 0, z]} rotation-y={turned ? Math.PI / 2 : 0}><House color={colors[0]} roof={colors[1]} /></group>)}
    </group>
  );
}

/* ---------- Things at the stops ---------- */

/** The project picture on a big screen, turned to face the viewer. */
function Billboard({ map }: { map: THREE.Texture }) {
  return (
    <group position={at(1.4, -7.6)} rotation-y={Math.PI / 4}>
      {[-4, 4].map((x) => <Tube key={x} r={0.24} h={1.9} at={[x, 0, -0.1]} color="#2a2f55" sides={12} />)}
      {/* Leans back a little, so the picture is not squashed from above. */}
      <group position-y={1.7} rotation-x={-0.24}>
        <Box size={[12.4, 8.68, 0.5]} at={[0, 0, -0.3]} color="#1d2340" round={0.18} />
        <mesh position={[0, 4.34, 0]}><planeGeometry args={[11.9, 8.2]} /><meshBasicMaterial map={map} toneMapped={false} /></mesh>
      </group>
      <Glow at={[0, 0.06, 2]} size={[17, 9]} />
    </group>
  );
}

function ProjectStops() {
  const maps = useLoader(THREE.TextureLoader, projects.map((project) => project.src));
  useEffect(() => {
    for (const map of maps) {
      /* eslint-disable react-hooks/immutability -- textures are three.js objects, configured once */
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = 8;
      map.needsUpdate = true;
      /* eslint-enable react-hooks/immutability */
    }
  }, [maps]);
  return projects.map((project, i) => (
    <group key={project.id} position={at(0, (i + 1) * GAP)}>
      <Billboard map={maps[i]} />
      <group position={at(-4.9, 7.6)}><Place id={project.id} /><Glow at={[0, 0.06, 3]} size={[14, 12]} /></group>
    </group>
  ));
}

function useFontReady(family: string) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let live = true;
    document.fonts.load(`900 100px ${family}`).catch(() => {}).then(() => { if (live) setReady(true); });
    return () => { live = false; };
  }, [family]);
  return ready;
}

const CRATE = [5, 1.72, 2.3] as const;

/** One container for every skill, stacked by kind. */
function SkillYard({ family }: { family: string }) {
  const crates = useMemo(() => {
    // Where each stack stands. Extra stacks use the later places.
    const slots: Record<Layer, [number, number][]> = {
      mobile: [[-6.4, 7.4], [-11, 11]], backend: [[-3.2, -9.4], [1.8, -8.8], [6.8, -13]], web: [[6.9, -1.2], [-2, 13]],
    };
    return (Object.keys(slots) as Layer[]).flatMap((layer) => {
      const skills = Object.values(SKILLS).filter((skill) => skill.layer === layer);
      const height = Math.max(6, Math.ceil(skills.length / slots[layer].length));
      return skills.map((skill, i) => ({ skill, spot: slots[layer][Math.floor(i / height)], level: i % height }));
    });
  }, []);
  const labels = useMemo(() => crates.map(({ skill }) => {
    const canvas = document.createElement("canvas");
    canvas.width = 512; canvas.height = 152;
    const context = canvas.getContext("2d")!;
    context.fillStyle = "#fff";
    context.textBaseline = "middle";
    context.font = `900 100px ${family}`;
    const size = Math.min(100, 100 * 490 / context.measureText(skill.label).width);
    context.font = `900 ${size}px ${family}`;
    context.fillText(skill.label, 8, 84);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
  }), [crates, family]);
  useEffect(() => () => labels.forEach((label) => label.dispose()), [labels]);
  return (
    <group position={at(0, SKILL_STOP * GAP)}>
      {crates.map(({ skill, spot, level }, i) => (
        <group key={skill.name} position={at(spot[0], spot[1], level * CRATE[1])}>
          <Box size={[CRATE[0], CRATE[1] - 0.05, CRATE[2]]} color={LAYERS[skill.layer].color} round={0.06} />
          {[-1, 1].map((side) => <Box key={side} size={[0.16, CRATE[1], CRATE[2] + 0.1]} at={[side * CRATE[0] / 2, 0, 0]} color={LAYERS[skill.layer].glow} round={0.03} />)}
          <mesh position={[0, CRATE[1] / 2, CRATE[2] / 2 + 0.02]}><planeGeometry args={[4.5, 1.34]} /><meshBasicMaterial map={labels[i]} transparent toneMapped={false} /></mesh>
        </group>
      ))}
      <Glow at={at(0, 0, 0.06)} size={[30, 30]} />
    </group>
  );
}

/* ---------- Giant words lying on the ground ---------- */

const SLICES = 46;
/** Words cut out of many thin slices, which makes solid letters from any font. */
function Words({ lines, width, maxHeight, family, position, thick = 1.7, side, lit = false }: {
  lines: string[]; width: number; maxHeight: number; family: string; position: [number, number, number]; thick?: number; side: string; lit?: boolean;
}) {
  const text = lines.join("\n");
  const { map, ratio } = useMemo(() => {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d")!;
    const rows = text.split("\n");
    const set = (size: number) => { context.font = `900 ${size}px ${family}`; context.letterSpacing = `${-0.03 * size}px`; };
    set(100);
    const widest = Math.max(...rows.map((row) => context.measureText(row).width));
    const size = 100 * 2000 / widest;
    set(size);
    const boxes = rows.map((row) => context.measureText(row));
    const up = Math.max(...boxes.map((b) => b.actualBoundingBoxAscent)), down = Math.max(...boxes.map((b) => b.actualBoundingBoxDescent));
    const lead = up + size * 0.1;
    canvas.width = 2048;
    canvas.height = Math.ceil(up + down + lead * (rows.length - 1) + 24);
    set(size);
    // Almost invisible white behind the letters. Without it their edges mix with black.
    context.fillStyle = "rgba(255,255,255,0.004)";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#fff";
    rows.forEach((row, i) => context.fillText(row, 24, 12 + up + lead * i));
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    return { map, ratio: canvas.height / canvas.width };
  }, [text, family]);
  useEffect(() => () => map.dispose(), [map]);

  // Long on the ground, like letters painted on a road, so they look upright from this camera.
  const seen = Math.min(width * ratio * 1.25, maxHeight);
  const geometry = useMemo(() => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), []);
  const mesh = useRef<THREE.InstancedMesh>(null);
  const born = useRef(0);
  useLayoutEffect(() => {
    const matrix = new THREE.Matrix4(), color = new THREE.Color();
    for (let i = 0; i < SLICES; i++) {
      mesh.current?.setMatrixAt(i, matrix.makeTranslation(0, 0.04 + i / (SLICES - 1), 0));
      mesh.current?.setColorAt(i, color.set(i === SLICES - 1 ? "#ffffff" : side));
    }
    if (mesh.current?.instanceColor) mesh.current.instanceColor.needsUpdate = true;
    if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true;
  }, [side]);
  useFrame((_, delta) => {
    if (!mesh.current) return;
    born.current = Math.min(1, born.current + Math.min(delta, 0.05) / 0.9);
    mesh.current.scale.y = thick * (1 - (1 - born.current) ** 4) + 0.001;
  });
  return (
    <instancedMesh ref={mesh} args={[geometry, undefined, SLICES]} position={position} rotation-y={Math.PI / 4} scale={[width, 0.001, seen / SIN]} castShadow frustumCulled={false}>
      {lit ? <meshBasicMaterial map={map} alphaTest={0.5} toneMapped={false} shadowSide={THREE.DoubleSide} /> : <meshLambertMaterial map={map} alphaTest={0.5} shadowSide={THREE.DoubleSide} />}
    </instancedMesh>
  );
}

/* ---------- Van ---------- */

function Van() {
  const van = useRef<THREE.Group>(null), body = useRef<THREE.Group>(null);
  const wheels = useRef<(THREE.Group | null)[]>([]);
  const last = useRef(0);
  const cell = useRef<number | null>(null);
  useFrame(({ clock }, delta) => {
    if (!van.current || !body.current) return;
    const dt = Math.min(delta, 0.05);
    cell.current = THREE.MathUtils.damp(cell.current ?? toCell(ride.position), toCell(ride.position), 7, dt);
    const share = ROAD.share(cell.current);
    const point = ROAD.path.getPoint(share), tangent = ROAD.path.getTangent(share);
    van.current.position.copy(point);
    van.current.rotation.y = Math.atan2(-tangent.z, tangent.x);
    const moved = share * ROAD.length - last.current;
    last.current += moved;
    for (const wheel of wheels.current) if (wheel) wheel.rotation.z -= moved / 0.62;
    const speed = dt ? moved / dt : 0;
    body.current.rotation.z = THREE.MathUtils.damp(body.current.rotation.z, THREE.MathUtils.clamp(speed * 0.004, -0.1, 0.1), 6, dt);
    body.current.position.y = Math.sin(clock.elapsedTime * 22) * 0.012 + Math.min(0.05, Math.abs(speed) * 0.002) * Math.sin(clock.elapsedTime * 13);
  });
  const red = "#ff3b2b";
  return (
    <group ref={van}>
      <group ref={body}>
        <Box size={[4.9, 1.1, 2.3]} at={[0, 0.5, 0]} color={red} round={0.25} />
        <Box size={[3.9, 1.35, 2.16]} at={[-0.45, 1.5, 0]} color="#ffffff" round={0.3} />
        <Box size={[0.14, 0.85, 1.75]} at={[1.45, 1.72, 0]} material={glass} />
        {[1, -1].map((side) => [0.75, -0.55, -1.75].map((x) => <Box key={`${side}${x}`} size={[1, 0.72, 0.1]} at={[x, 1.75, side * 1.06]} material={glass} />))}
        <Box size={[0.2, 0.34, 2.36]} at={[2.38, 0.55, 0]} color="#e6e9f5" />
        {[0.75, -0.75].map((z) => <Box key={z} size={[0.12, 0.34, 0.42]} at={[2.42, 1.02, z]} material={glass} />)}
        {/* The load: an app, a server and a website. */}
        <Box size={[3.4, 0.1, 1.9]} at={[-0.5, 2.88, 0]} color="#2a2f55" />
        <Box size={[1, 0.85, 1.5]} at={[-1.6, 2.98, 0]} color={LAYERS.mobile.color} /><Box size={[1, 1.2, 1.5]} at={[-0.5, 2.98, 0]} color={LAYERS.backend.color} /><Box size={[1, 0.65, 1.5]} at={[0.6, 2.98, 0]} color={LAYERS.web.color} />
      </group>
      {[[1.45, 1.08], [-1.45, 1.08], [1.45, -1.08], [-1.45, -1.08]].map(([x, z], i) => (
        <group key={i} position={[x, 0.62, z]} ref={(wheel) => { wheels.current[i] = wheel; }}>
          <Tube r={0.6} h={0.42} at={[0, -0.21, 0]} turn={[Math.PI / 2, 0, 0]} color="#1d2340" />
          <Box size={[0.62, 0.62, 0.5]} at={[0, -0.31, 0]} color="#e6e9f5" />
        </group>
      ))}
      <Glow at={[5.6, 0.12, 0]} size={[8, 4.4]} />
    </group>
  );
}

/* ---------- Camera, light and layout ---------- */

function World({ family }: { family: string }) {
  const { size } = useThree();
  const fontReady = useFontReady(family);
  // Below 1024px the text is under the town, not beside it. Same breakpoint as `lg:` in page.tsx.
  const narrow = size.width < 1024;
  const aspect = size.width / size.height;
  const high = narrow ? Math.max(40, 17.6 / aspect) : Math.max(25, 34 / aspect);
  const wide = high * aspect;
  // Where a stop appears on the screen, in metres from the middle.
  const view = useMemo(() => ({
    x: narrow ? 0 : wide * 0.236,
    y: narrow ? high * 0.22 - 3.4 : -2.8,
    first: high * (narrow ? -0.2 : -0.27),
    last: high * 0.31,
  }), [narrow, wide, high]);

  const sun = useRef<THREE.DirectionalLight>(null), sky = useRef<THREE.HemisphereLight>(null), focus = useRef<THREE.Object3D>(null);
  const smooth = useRef<number | null>(null);
  const lean = useRef({ x: 0, y: 0, nowX: 0, nowY: 0 });
  const colors = useMemo(() => ({ day: new THREE.Color("#fff6e8"), moon: new THREE.Color("#b9c4ff"), skyDay: new THREE.Color("#ffffff"), skyNight: new THREE.Color("#b4baff") }), []);

  useEffect(() => {
    if (sun.current && focus.current) sun.current.target = focus.current;
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      lean.current.x = event.clientX / window.innerWidth - 0.5;
      lean.current.y = event.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  useFrame(({ camera }, delta) => {
    const dt = Math.min(delta, 0.05), damp = THREE.MathUtils.damp;
    const position = smooth.current = damp(smooth.current ?? ride.position, ride.position, 7, dt);
    const start = Math.max(0, 1 - position), end = Math.max(0, position - LAST + 1);
    const y = view.y + (view.first - view.y) * start + (view.last - view.y) * end;
    const target = at(-view.x, toCell(position) * GAP + y / SIN);
    const l = lean.current;
    l.nowX = damp(l.nowX, l.x, 4, dt); l.nowY = damp(l.nowY, l.y, 4, dt);
    const turn = Math.PI / 4 - l.nowX * 0.09, pitch = PITCH + l.nowY * 0.05, far = 90;
    camera.position.set(target[0] + Math.sin(turn) * Math.cos(pitch) * far, Math.sin(pitch) * far, target[2] + Math.cos(turn) * Math.cos(pitch) * far);
    camera.lookAt(target[0], 0, target[2]);
    if (camera.zoom !== size.height / high) {
      camera.zoom = size.height / high;
      camera.updateProjectionMatrix();
    }
    focus.current?.position.set(...target);
    if (sun.current) {
      sun.current.position.set(target[0] - 26, 44, target[2] + 30);
      sun.current.intensity = 2.3 - ride.night * 1.2;
      sun.current.color.lerpColors(colors.day, colors.moon, ride.night);
    }
    if (sky.current) {
      sky.current.intensity = 1.75 - ride.night * 0.3;
      sky.current.color.lerpColors(colors.skyDay, colors.skyNight, ride.night);
    }
  });

  const shadow = Math.max(wide, high) * 0.8;
  const firstCentre = (view.first - high * (narrow ? 0.045 : 0.1)) / SIN;
  const lastCentre = (view.last - high * (narrow ? 0.04 : 0.03)) / SIN;
  return (
    <>
      <hemisphereLight ref={sky} groundColor="#cfd3ff" />
      <directionalLight ref={sun} key={Math.round(shadow)} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.05}>
        <orthographicCamera attach="shadow-camera" args={[-shadow, shadow, shadow, -shadow, 1, 140]} />
      </directionalLight>
      <object3D ref={focus} />
      <Ground />
      <Night />
      <Road />
      <Scenery />
      <Van />
      {fontReady && (
        <>
          <Words lines={narrow ? config.author.split(" ") : [config.author]} width={wide * 0.92} maxHeight={high * (narrow ? 0.34 : 0.42)} family={family} position={at(-view.x, firstCentre)} side="#ff3b2b" />
          <Words lines={["Hire me"]} width={wide * (narrow ? 0.92 : 0.86)} maxHeight={high * 0.3} family={family} position={at(-view.x, LAST_CELL * GAP + lastCentre)} side="#ff5a36" lit />
          <SkillYard family={family} />
        </>
      )}
      <group position={at(0, JOB_STOP * GAP)}><City jobs={EXPERIENCE.length} /></group>
      <group position={at(6.3, LAST_CELL * GAP - 0.8)}><House /><Smoke at={[-1.5, 5.4, -0.6]} /><Glow at={[0, 0.06, 3]} size={[14, 10]} /></group>
      <Suspense fallback={null}><ProjectStops /></Suspense>
    </>
  );
}

/** Only shows shadows. The colour of the ground is the colour of the page. */
function Ground() {
  const middle = LAST_CELL * GAP / 2;
  return (
    <mesh rotation-x={-Math.PI / 2} position={at(0, middle)} receiveShadow renderOrder={-1}>
      <planeGeometry args={[LAST_CELL * GAP + 200, LAST_CELL * GAP + 200]} /><shadowMaterial color="#10143a" opacity={0.26} depthWrite={false} />
    </mesh>
  );
}

class Guard extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFail(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function V3World({ family, onFail }: { family: string; onFail: () => void }) {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0">
      <Guard onFail={onFail}>
        <Canvas
          orthographic flat shadows="percentage" dpr={[1, 1.75]}
          camera={{ position: [50, 50, 50], near: 1, far: 220 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          onCreated={({ gl }) => gl.domElement.addEventListener("webglcontextlost", onFail, { once: true })}
        >
          <World family={family} />
        </Canvas>
      </Guard>
    </div>
  );
}

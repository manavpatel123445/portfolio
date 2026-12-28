"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export const GRAPHITE = "#1b1d2a";
const GREEN = "#07946c";

function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y).absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x, y - r).absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  s.lineTo(-x + r, y).absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-x, -y + r).absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/** A slab with rounded corners and soft edges, centred on the origin. */
function slab(w: number, h: number, d: number, r: number, bevel: number) {
  const geometry = new THREE.ExtrudeGeometry(roundedRect(w - bevel * 2, h - bevel * 2, Math.max(r - bevel, 0.01)), {
    depth: d - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 14,
  });
  geometry.translate(0, 0, -(d - bevel * 2) / 2);
  return geometry;
}

function screenGeometry(w: number, h: number, r: number) {
  const geometry = new THREE.ShapeGeometry(roundedRect(w, h, r), 14);
  const position = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i) / w + 0.5, position.getY(i) / h + 0.5);
  return geometry;
}

/** The picture on a device. Mostly self-lit, so it stays readable from any side. */
function Screen({ map, geometry, z }: { map: THREE.Texture; geometry: THREE.BufferGeometry; z: number }) {
  return (
    <mesh geometry={geometry} position-z={z}>
      <meshBasicMaterial map={map} toneMapped={false} />
    </mesh>
  );
}

export function Phone({ map }: { map: THREE.Texture }) {
  const [body, screen, bump] = useMemo(() => [slab(1.56, 3.5, 0.2, 0.27, 0.05), screenGeometry(1.44, 3.385, 0.21), slab(0.62, 0.62, 0.1, 0.16, 0.03)], []);
  const lens = useMemo(() => new THREE.CylinderGeometry(0.115, 0.115, 0.07, 28).rotateX(Math.PI / 2), []);
  return (
    <group>
      <mesh geometry={body} castShadow><meshPhysicalMaterial color="#15161f" metalness={0.85} roughness={0.28} clearcoat={1} /></mesh>
      <Screen map={map} geometry={screen} z={0.102} />
      <mesh position={[0, 1.5, 0.108]} geometry={useMemo(() => screenGeometry(0.4, 0.11, 0.054), [])}><meshBasicMaterial color="#07070c" /></mesh>
      <mesh geometry={bump} position={[-0.38, 1.33, -0.13]}><meshPhysicalMaterial color="#232534" metalness={0.6} roughness={0.3} /></mesh>
      {[[-0.52, 1.47], [-0.24, 1.47], [-0.38, 1.2]].map(([x, y]) => (
        <mesh key={x} geometry={lens} position={[x, y, -0.2]}><meshPhysicalMaterial color="#06070c" metalness={0.2} roughness={0.05} clearcoat={1} /></mesh>
      ))}
    </group>
  );
}

export function WebScreen({ map }: { map: THREE.Texture }) {
  const [body, screen, neck, foot] = useMemo(() => [
    slab(4.75, 3.32, 0.17, 0.16, 0.05), screenGeometry(4.55, 3.138, 0.08), slab(0.7, 0.8, 0.1, 0.05, 0.03), slab(1.7, 0.95, 0.09, 0.14, 0.03),
  ], []);
  const metal = <meshPhysicalMaterial color="#d9dce6" metalness={0.9} roughness={0.25} />;
  return (
    <group>
      <mesh geometry={body}><meshPhysicalMaterial color="#15161f" metalness={0.8} roughness={0.3} clearcoat={1} /></mesh>
      <Screen map={map} geometry={screen} z={0.087} />
      <mesh geometry={neck} position={[0, -1.85, -0.16]}>{metal}</mesh>
      <mesh geometry={foot} position={[0, -2.24, 0.08]} rotation-x={-Math.PI / 2}>{metal}</mesh>
    </group>
  );
}

/** Three server units with working lights. */
export function Server() {
  const [unit, vent, light] = useMemo(() => [slab(3.6, 0.66, 2.3, 0.1, 0.04), slab(0.07, 0.36, 0.05, 0.034, 0.012), new THREE.SphereGeometry(0.042, 12, 12)], []);
  const lights = useRef<THREE.InstancedMesh>(null);
  const vents = useMemo(() => {
    const all: [number, number][] = [];
    for (let u = 0; u < 3; u++) for (let i = 0; i < 13; i++) all.push([-1.45 + i * 0.145, (u - 1) * 0.76]);
    return all;
  }, []);
  const color = useMemo(() => new THREE.Color(), []);
  const matrix = useMemo(() => new THREE.Matrix4(), []);
  useFrame(({ clock }) => {
    const mesh = lights.current;
    if (!mesh) return;
    for (let i = 0; i < 12; i++) {
      const row = Math.floor(i / 4);
      mesh.setMatrixAt(i, matrix.makeTranslation(0.85 + (i % 4) * 0.2, (row - 1) * 0.76, 1.17));
      const on = Math.sin(clock.elapsedTime * (2.2 + (i * 37 % 11) * 0.45) + i * 1.7) > -0.25;
      mesh.setColorAt(i, color.set(on ? "#56ffc4" : "#12372c"));
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });
  return (
    <group>
      {[-1, 0, 1].map((row) => (
        <group key={row} position-y={row * 0.76}>
          <mesh geometry={unit}><meshPhysicalMaterial color={GRAPHITE} metalness={0.55} roughness={0.34} clearcoat={0.6} /></mesh>
          <mesh position={[1.66, 0, 1.17]} geometry={vent}><meshPhysicalMaterial color={GREEN} roughness={0.3} /></mesh>
        </group>
      ))}
      {vents.map(([x, y]) => <mesh key={`${x}${y}`} geometry={vent} position={[x, y, 1.16]}><meshStandardMaterial color="#4b4f68" roughness={0.5} metalness={0.4} /></mesh>)}
      <instancedMesh ref={lights} args={[light, undefined, 12]}><meshBasicMaterial toneMapped={false} /></instancedMesh>
    </group>
  );
}

/** Stacked discs: the usual picture of a database. */
export function Database() {
  const disc = useMemo(() => {
    const r = 1.35, h = 0.62, b = 0.1;
    const points = [new THREE.Vector2(0, -h / 2)];
    for (let i = 0; i <= 6; i++) { const a = -Math.PI / 2 + (i / 6) * Math.PI / 2; points.push(new THREE.Vector2(r - b + Math.cos(a) * b, -h / 2 + b + Math.sin(a) * b)); }
    for (let i = 0; i <= 6; i++) { const a = (i / 6) * Math.PI / 2; points.push(new THREE.Vector2(r - b + Math.cos(a) * b, h / 2 - b + Math.sin(a) * b)); }
    points.push(new THREE.Vector2(0, h / 2));
    return new THREE.LatheGeometry(points, 72);
  }, []);
  const ring = useMemo(() => new THREE.TorusGeometry(1.352, 0.022, 8, 90).rotateX(Math.PI / 2), []);
  return (
    <group>
      {[-1, 0, 1].map((row) => (
        <group key={row} position-y={row * 0.76}>
          <mesh geometry={disc}><meshPhysicalMaterial color={GREEN} roughness={0.22} metalness={0.05} clearcoat={1} clearcoatRoughness={0.15} /></mesh>
          <mesh geometry={ring}><meshBasicMaterial color="#a8ffe2" toneMapped={false} /></mesh>
        </group>
      ))}
    </group>
  );
}

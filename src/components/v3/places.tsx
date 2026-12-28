"use client";
import { useMemo, type ReactNode } from "react";
import * as THREE from "three";
import { Box, Glow, Roof, Smoke, Tube, glass, paint, type Vec } from "./kit";

const INK = "#1d2340";

/** A row of windows on the left-facing side of a building. */
function Windows({ count, y, z, gap = 1.5, size = [0.95, 1.1] }: { count: number; y: number; z: number; gap?: number; size?: [number, number] }) {
  return Array.from({ length: count }, (_, i) => (
    <Box key={i} size={[size[0], size[1], 0.12]} at={[(i - (count - 1) / 2) * gap, y, z]} material={glass} round={0.05} />
  ));
}

function Awning({ width, at, color }: { width: number; at: Vec; color: string }) {
  const count = Math.round(width / 0.7);
  return (
    <group position={at} rotation-x={0.42}>
      {Array.from({ length: count }, (_, i) => (
        <Box key={i} size={[width / count, 0.14, 1.5]} at={[(i - (count - 1) / 2) * width / count, 0, 0]} color={i % 2 ? "#ffffff" : color} round={0.03} />
      ))}
    </group>
  );
}

function Warehouse() {
  return (
    <group>
      <Box size={[8, 3.8, 5.6]} color="#2f6bff" />
      {[-1.87, 0, 1.87].map((z) => <Roof key={z} size={[8, 1.6, 1.86]} at={[0, 3.8, z]} color="#e8eeff" ridge={0} />)}
      {[-2.1, 1.2].map((x) => (
        <group key={x} position={[x, 0, 2.8]}>
          <Box size={[2.5, 2.7, 0.14]} color="#ffffff" />
          {[0.5, 1, 1.5, 2].map((y) => <Box key={y} size={[2.4, 0.07, 0.2]} at={[0, y, 0]} color="#b9c6e6" round={0} />)}
        </group>
      ))}
      {([[3.6, 0, 3.9], [2.6, 0, 4.4], [3.3, 1, 4.1]] as Vec[]).map((at, i) => <Box key={i} size={[0.98, 0.98, 0.98]} at={at} color={i === 1 ? "#ffb64d" : "#e0913a"} round={0.06} turn={[0, i * 0.3, 0]} />)}
    </group>
  );
}

function Pine({ at, size = 1 }: { at: Vec; size?: number }) {
  return (
    <group position={at} scale={size}>
      <Tube r={0.2} h={0.7} color="#7a4a35" sides={8} />
      <Tube r={1} top={0.35} h={1.3} at={[0, 0.6, 0]} color="#127a5b" sides={9} /><Tube r={0.75} top={0} h={1.4} at={[0, 1.6, 0]} color="#17906b" sides={9} />
    </group>
  );
}

function PhotoStudio() {
  return (
    <group>
      <Box size={[6.8, 3.6, 5]} color="#ffd9e6" /><Box size={[7.1, 0.35, 5.3]} at={[0, 3.6, 0]} color="#ffffff" />
      <Box size={[1.3, 2.3, 0.14]} at={[2.2, 0, 2.5]} color={INK} /><Box size={[3.4, 2, 0.14]} at={[-1, 0.6, 2.5]} material={glass} />
      {/* A camera on the roof. */}
      <group position={[0, 3.95, 0]}>
        <Box size={[4.6, 2.8, 2.1]} color={INK} round={0.3} /><Box size={[4.62, 0.7, 2.12]} at={[0, 1.4, 0]} color="#e8447a" round={0.05} />
        <Box size={[1.5, 0.6, 1.4]} at={[0, 2.7, 0]} color={INK} /><Box size={[0.6, 0.35, 0.6]} at={[1.6, 2.75, 0]} color="#e8447a" />
        <Tube r={1.15} h={1} at={[0, 0.85, 1.4]} turn={[Math.PI / 2, 0, 0]} color="#e9ecf6" /><Tube r={0.85} h={1.1} at={[0, 0.8, 1.42]} turn={[Math.PI / 2, 0, 0]} material={glass} />
      </group>
    </group>
  );
}

function Shop() {
  return (
    <group>
      <Box size={[6.8, 4.4, 5]} color="#1aa7c4" /><Box size={[7.1, 0.4, 5.3]} at={[0, 4.4, 0]} color="#ffffff" />
      <Box size={[1.3, 2.2, 0.14]} at={[-2.2, 0, 2.5]} color={INK} /><Box size={[3.4, 1.4, 0.14]} at={[1, 0.7, 2.5]} material={glass} />
      <Awning width={6.8} at={[0, 2.7, 3.1]} color="#1aa7c4" /><Windows count={4} y={3.2} z={2.5} size={[0.9, 0.8]} />
    </group>
  );
}

export function House({ color = "#ffffff", roof = "#e2482d" }: { color?: string; roof?: string }) {
  return (
    <group>
      <Box size={[5, 2.7, 4]} color={color} /><Roof size={[5.6, 2, 4.8]} at={[0, 2.7, 0]} color={roof} />
      <Box size={[0.6, 1.6, 0.6]} at={[-1.5, 3.4, -0.6]} color="#7b3f35" />
      <Box size={[1, 1.8, 0.14]} at={[0, 0, 2]} color={INK} />
      {[-1.6, 1.6].map((x) => <Box key={x} size={[1, 1, 0.14]} at={[x, 0.9, 2]} material={glass} />)}
      <Box size={[0.14, 1, 1.4]} at={[2.5, 0.9, 0]} material={glass} />
    </group>
  );
}

function officeTexture(lit: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = 160; canvas.height = 320;
  const context = canvas.getContext("2d")!;
  context.fillStyle = lit ? "#000" : "#fff";
  context.fillRect(0, 0, 160, 320);
  for (let y = 0; y < 10; y++) for (let x = 0; x < 5; x++) {
    const on = (x * 7 + y * 13 + x * y * 3) % 5 > 1;
    context.fillStyle = lit ? (on ? "#fff" : "#000") : "#7f93c4";
    context.fillRect(8 + x * 30, 10 + y * 31, 22, 19);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** The city for the jobs you have had: one tall tower for each, with smaller ones around them. */
export function City({ jobs }: { jobs: number }) {
  const towers = useMemo(() => {
    const map = officeTexture(false), light = officeTexture(true);
    const slots: [number, number, number, number, string][] = [
      [1, -8.5, 3.6, 12.5, "#7a6cf0"], [6, -6, 3.2, 10.5, "#3f8cff"], [-7.5, 4, 3.2, 8, "#18a98a"],
      [-3.4, 8.5, 3, 5.4, "#ff6d8d"], [-8.3, 11.5, 2.8, 3.6, "#ffa24a"], [-3.6, -9.5, 2.8, 7, "#5561c9"],
    ];
    return slots.map(([u, v, width, height, color], i) => ({
      u, v, width, height: i < jobs || i > 3 ? height : height * 0.7,
      materials: (() => {
        const wall = new THREE.MeshLambertMaterial({ color, map, emissive: "#ffc65c", emissiveMap: light, emissiveIntensity: 0.9 });
        const top = paint("#d8def5");
        return [wall, wall, top, top, wall, wall];
      })(),
    }));
  }, [jobs]);
  return towers.map(({ u, v, width, height, materials }) => (
    <group key={u} position={[(u + v) * Math.SQRT1_2, 0, (v - u) * Math.SQRT1_2]}>
      <mesh castShadow receiveShadow material={materials} position-y={height / 2}><boxGeometry args={[width, height, width]} /></mesh>
      <Box size={[width * 0.5, 0.7, width * 0.5]} at={[0, height, 0]} color="#aeb8de" />
      <Glow at={[0, 0.06, 0]} size={[width * 3, width * 3]} />
    </group>
  ));
}

/** The building at each project, by project id. Any other project gets a shop. */
const BUILDINGS: Record<string, () => ReactNode> = {
  gearloop: Warehouse, camera: PhotoStudio,
};
export function Place({ id }: { id: string }) {
  const Building = BUILDINGS[id] ?? Shop;
  return <Building />;
}

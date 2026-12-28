"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { ride } from "./ride";

/** Building blocks for the town. Sizes are in metres; everything stands on y = 0. */
export type Vec = [number, number, number];

const materials = new Map<string, THREE.MeshLambertMaterial>();
export function paint(color: string) {
  let material = materials.get(color);
  if (!material) materials.set(color, material = new THREE.MeshLambertMaterial({ color }));
  return material;
}

/** Window glass. It lights up at night. */
export const glass = new THREE.MeshLambertMaterial({ color: "#bfe4ff", emissive: "#ffc65c", emissiveIntensity: 0 });

const boxes = new Map<string, THREE.BufferGeometry>();
function box(w: number, h: number, d: number, r: number) {
  const key = [w, h, d, r].join();
  let geometry = boxes.get(key);
  if (!geometry) boxes.set(key, geometry = r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d));
  return geometry;
}

type Common = { at?: Vec; color?: string; material?: THREE.Material; turn?: Vec };

/** `at` is the middle of the bottom face. */
export function Box({ size: [w, h, d], at = [0, 0, 0], color = "#ffffff", material, round = 0.1, turn }: Common & { size: Vec; round?: number }) {
  return <mesh castShadow receiveShadow geometry={box(w, h, d, Math.min(round, w / 2.1, h / 2.1, d / 2.1))} material={material ?? paint(color)} position={[at[0], at[1] + h / 2, at[2]]} rotation={turn} />;
}

export function Tube({ r, top = r, h, at = [0, 0, 0], color = "#ffffff", material, turn, sides = 28 }: Common & { r: number; top?: number; h: number; sides?: number }) {
  return (
    <mesh castShadow receiveShadow material={material ?? paint(color)} position={[at[0], at[1] + h / 2, at[2]]} rotation={turn}>
      <cylinderGeometry args={[top, r, h, sides]} />
    </mesh>
  );
}

/** A triangle roof. The ridge runs along x. */
export function Roof({ size: [w, h, d], at = [0, 0, 0], color = "#ffffff", ridge = 0.5 }: Common & { size: Vec; ridge?: number }) {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(d * (0.5 - ridge), h)]);
    return new THREE.ExtrudeGeometry(shape, { depth: w, bevelEnabled: false }).translate(0, 0, -w / 2).rotateY(Math.PI / 2);
  }, [w, h, d, ridge]);
  return <mesh castShadow receiveShadow geometry={geometry} material={paint(color)} position={at} />;
}

export function Smoke({ at }: { at: Vec }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    group.current?.children.forEach((puff, i) => {
      const t = (clock.elapsedTime * 0.22 + i / 4) % 1;
      puff.position.set(t * 1.1, t * 3.4, -t * 0.5);
      puff.scale.setScalar(Math.sin(t * Math.PI) * 0.55 + 0.001);
    });
  });
  return (
    <group ref={group} position={at}>
      {[0, 1, 2, 3].map((i) => <mesh key={i} material={paint("#ffffff")}><icosahedronGeometry args={[0.8, 2]} /></mesh>)}
    </group>
  );
}

function radial() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const context = canvas.getContext("2d")!;
  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.5, "rgba(255,255,255,0.35)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}
let glowMaterial: THREE.MeshBasicMaterial | null = null;
/** A pool of light on the ground. Only visible at night. */
export function glow() {
  return glowMaterial ??= new THREE.MeshBasicMaterial({ map: radial(), color: "#ffd88a", transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
}
export function Glow({ at, size }: { at: Vec; size: [number, number] }) {
  const material = useMemo(() => glow(), []);
  return <mesh material={material} position={at} rotation-x={-Math.PI / 2} scale={[size[0], size[1], 1]} renderOrder={2}><planeGeometry /></mesh>;
}

/** Turns the shared lights on and off with the time of day. */
export function Night() {
  useFrame(() => {
    glass.emissiveIntensity = ride.night * 1.1;
    glow().opacity = ride.night * 0.62;
  });
  return null;
}

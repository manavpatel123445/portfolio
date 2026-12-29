import { BoxGeometry, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Group, LatheGeometry, Mesh, MeshPhysicalMaterial, Shape, SphereGeometry, TorusGeometry, Vector2, type BufferGeometry, type Object3D } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/* THE SMALL 3D THINGS THAT COME OUT OF THE PHONE: seven for each game. Each one is about 1 wide, with its middle at 0. */
const paints = new Map<string, MeshPhysicalMaterial>();
const paint = (color: string, shiny = false) => {
  const key = color + shiny;
  if (!paints.has(key)) paints.set(key, new MeshPhysicalMaterial({ color, roughness: shiny ? 0.24 : 0.46, metalness: shiny ? 0.18 : 0, clearcoat: 0.55, clearcoatRoughness: 0.32 }));
  return paints.get(key)!;
};
const part = (shape: BufferGeometry, color: string, [x, y, z]: number[] = [0, 0, 0], shiny = false) => {
  const mesh = new Mesh(shape, paint(color, shiny));
  mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true;
  return mesh;
};
const join = (...items: Object3D[]) => { const group = new Group(); group.add(...items); return group; };
const ball = (r: number, color: string, at?: number[]) => part(new SphereGeometry(r, 32, 22), color, at);
const block = (w: number, h: number, d: number, color: string, at?: number[], r = 0.05) => part(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), color, at);
const round = (r: number, h: number, color: string, at?: number[], top = r) => part(new CylinderGeometry(top, r, h, 36), color, at);
const lathe = (points: number[][], color: string) => part(new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), 36), color);
const leaf = (x: number, y: number, s = 1) => { const item = ball(0.17 * s, "#3aa655", [x, y, 0]); item.scale.set(1.5, 0.35, 0.8); item.rotation.z = 0.4; return item; };

const coin = () => {
  const edge = part(new TorusGeometry(0.4, 0.09, 16, 48), "#ffb52e", undefined, true);
  const face = part(new CylinderGeometry(0.4, 0.4, 0.09, 48), "#ffc94f", undefined, true); face.rotation.x = Math.PI / 2;
  const mark = block(0.13, 0.36, 0.17, "#ff9d1f", undefined, 0.05);
  return join(edge, face, mark);
};
const star = () => {
  const shape = new Shape();
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.23 : 0.46; shape[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); }
  const body = new ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.08, bevelSegments: 5 }); body.translate(0, 0, -0.05);
  return join(part(body, "#ffc62e"));
};
const cloud = () => join(ball(0.3, "#ffffff"), ball(0.22, "#ffffff", [0.32, -0.05, 0.02]), ball(0.2, "#ffffff", [-0.3, -0.07, 0]), ball(0.17, "#ffffff", [0.12, -0.12, 0.17]));
const house = () => {
  const roof = part(new ConeGeometry(0.58, 0.4, 4), "#ff5a3c", [0, 0.42, 0]); roof.rotation.y = Math.PI / 4;
  return join(block(0.7, 0.62, 0.66, "#fff3e6", [0, -0.08, 0]), roof, block(0.18, 0.32, 0.06, "#7a4be0", [-0.14, -0.21, 0.33], 0.03), block(0.18, 0.18, 0.06, "#ffd98a", [0.17, -0.04, 0.33], 0.03), block(0.12, 0.3, 0.12, "#fff3e6", [0.2, 0.46, -0.08], 0.03));
};
const orange = () => join(ball(0.42, "#ff9a2e"), round(0.035, 0.12, "#7a4a2f", [0, 0.44, 0]), leaf(0.16, 0.45));
const lemon = () => { const body = ball(0.36, "#ffdc3d"); body.scale.set(1.18, 0.95, 0.95); return join(body, ball(0.1, "#ffdc3d", [0.43, 0, 0]), ball(0.08, "#f2c21f", [-0.43, 0, 0]), leaf(-0.06, 0.37, 0.9)); };
const berry = () => {
  const group = join(lathe([[0, -0.44], [0.16, -0.38], [0.36, -0.1], [0.42, 0.12], [0.34, 0.3], [0.14, 0.37], [0, 0.37]], "#f0394f"));
  for (let i = 0; i < 6; i++) { const green = part(new ConeGeometry(0.09, 0.32, 8), "#3aa655", [Math.cos(i * 1.047) * 0.16, 0.38, Math.sin(i * 1.047) * -0.16]); green.rotation.set(0, i * 1.047, -1.25); group.add(green); }
  for (let i = 0; i < 16; i++) { const a = i * 2.4, y = -0.26 + (i % 4) * 0.14, r = [0.255, 0.355, 0.41, 0.4][i % 4]; group.add(ball(0.026, "#ffe08a", [Math.cos(a) * r, y, Math.sin(a) * r])); }
  return group;
};
const grapes = () => join(...[[-0.2, 0.18, 0.08], [0.2, 0.18, 0.08], [0, 0.2, -0.18], [-0.12, -0.08, -0.06], [0.14, -0.08, 0.04], [0, 0.02, 0.24], [0, -0.32, 0.02]].map((at) => ball(0.21, "#8b4fe0", at)), round(0.03, 0.16, "#7a4a2f", [0, 0.42, 0]), leaf(0.12, 0.42));
const pear = () => join(lathe([[0, -0.46], [0.24, -0.43], [0.42, -0.2], [0.37, 0.04], [0.22, 0.24], [0.16, 0.4], [0, 0.46]], "#a6d64a"), round(0.03, 0.16, "#7a4a2f", [0, 0.5, 0]), leaf(0.14, 0.5));
const bomb = () => join(ball(0.38, "#3b2566"), round(0.12, 0.14, "#8d7bb8", [0.1, 0.38, 0]), ball(0.09, "#ff6a4d", [0.14, 0.54, 0]));
const tyre = (r = 0.3) => { const rubber = part(new TorusGeometry(r, r * 0.42, 18, 40), "#2b2240"), rim = part(new CylinderGeometry(r * 0.66, r * 0.66, r * 0.5, 30), "#fff3e6"); rim.rotation.x = Math.PI / 2; return join(rubber, rim); };
const car = (color: string) => {
  const group = join(block(1, 0.22, 0.52, color, [0, -0.02, 0], 0.1), block(0.5, 0.22, 0.44, "#3a2f5e", [-0.05, 0.16, 0], 0.08), block(0.4, 0.06, 0.4, color, [-0.05, 0.28, 0], 0.03), block(0.08, 0.05, 0.56, "#fff3e6", [-0.47, 0.2, 0], 0.02));
  for (const x of [-0.3, 0.31]) for (const z of [-0.25, 0.25]) { const wheel = tyre(0.1); wheel.position.set(x, -0.12, z); group.add(wheel); }
  for (const z of [-0.16, 0.16]) group.add(block(0.04, 0.07, 0.12, "#fff3c4", [0.49, 0.02, z], 0.02));
  return group;
};
const cone = () => join(block(0.62, 0.07, 0.62, "#ff5a3c", [0, -0.38, 0], 0.03), part(new CylinderGeometry(0.05, 0.24, 0.74, 32), "#ff5a3c", [0, 0, 0]), part(new CylinderGeometry(0.125, 0.18, 0.18, 32), "#ffffff", [0, 0.02, 0]));
const flag = () => {
  const group = join(round(0.03, 1.05, "#fff3e6", [-0.36, -0.05, 0]), ball(0.05, "#ff5a3c", [-0.36, 0.5, 0]));
  for (let x = 0; x < 5; x++) for (let y = 0; y < 4; y++) { const cell = part(new BoxGeometry(0.14, 0.12, 0.03), (x + y) % 2 ? "#ffffff" : "#2b2240", [-0.26 + x * 0.14, 0.42 - y * 0.12, Math.sin(x * 1.1) * 0.06]); cell.rotation.y = -Math.cos(x * 1.1) * 0.4; group.add(cell); }
  return group;
};

/** The first name is the id of the game in src/data/game-developer.ts. */
export const PIECES: Record<string, (() => Group)[]> = {
  "roof-dash": [coin, cloud, house, coin, star, coin, coin],
  "fruit-pop": [orange, berry, pear, grapes, lemon, star, bomb],
  "tiny-drift": [flag, cone, () => car("#ff5a3c"), tyre, () => car("#35bfae"), cone, star],
};
export const OTHER = PIECES["roof-dash"];

import { BackSide, BufferAttribute, CanvasTexture, CatmullRomCurve3, CylinderGeometry, EdgesGeometry, ExtrudeGeometry, Group, LinearFilter, Mesh, MeshBasicMaterial, NoColorSpace, Path, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, Shape, SphereGeometry, SRGBColorSpace, TextureLoader, TubeGeometry, Vector2, Vector3, WebGLRenderer, type BufferGeometry, type Object3D } from "three";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";

/* A whole product as a drawing in 3D: phone, website, server and data. Ink lines, white paper, and thin lines for the shade, like a printed manual. */
const INK = "#232069", PAPER = "#f7bcc6", SIGNAL = "#e63312";
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const ease = (n: number) => { const t = clamp(n); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Where the eye is in each step: the point it looks at, the turn, the height, how far away, and where that point is on the screen (from 0 to 1). */
type Eye = { at: [number, number, number]; turn: number; up: number; far: number; x: number; y: number };
const WIDE: Eye[] = [
  { at: [0.85, 1.3, 0.1], turn: -0.6, up: 0.32, far: 12.9, x: 0.705, y: 0.53 },
  { at: [-2.35, 0.95, 0.5], turn: 0.42, up: 0.16, far: 4.5, x: 0.68, y: 0.5 },
  { at: [0, 1.5, 0], turn: -0.24, up: 0.08, far: 6.7, x: 0.7, y: 0.5 },
  { at: [3.1, 1, 0], turn: -0.5, up: 0.3, far: 6.6, x: 0.71, y: 0.52 },
];
const SMALL: Eye[] = [
  { at: [0.85, 1.2, 0.1], turn: -0.6, up: 0.34, far: 23.5, x: 0.5, y: 0.69 },
  { at: [-2.35, 0.98, 0.5], turn: 0.42, up: 0.16, far: 7.6, x: 0.5, y: 0.37 },
  { at: [0, 1.3, 0], turn: -0.2, up: 0.1, far: 14, x: 0.5, y: 0.37 },
  { at: [3.3, 1.05, 0], turn: -0.5, up: 0.32, far: 12.6, x: 0.5, y: 0.38 },
];

const plate = (w: number, h: number, r: number, hole?: [number, number, number]) => {
  const draw = <T extends Path>(path: T, x: number, y: number, c: number) => {
    path.moveTo(-x + c, -y); path.lineTo(x - c, -y); path.absarc(x - c, -y + c, c, -Math.PI / 2, 0, false);
    path.lineTo(x, y - c); path.absarc(x - c, y - c, c, 0, Math.PI / 2, false);
    path.lineTo(-x + c, y); path.absarc(-x + c, y - c, c, Math.PI / 2, Math.PI, false);
    path.lineTo(-x, -y + c); path.absarc(-x + c, -y + c, c, Math.PI, Math.PI * 1.5, false);
    return path;
  };
  const shape = draw(new Shape(), w / 2, h / 2, r);
  if (hole) shape.holes.push(draw(new Path(), hole[0] / 2, hole[1] / 2, hole[2]));
  return shape;
};

export type Look = { /** 0 to 3: which part. */ step: number; /** 1 = all parts are apart, 0 = the product is complete. */ apart: number; /** 0 = drawing, 1 = the real screen. */ real: number; /** How far the signal is in the cables, 0 to 1. */ signal: number; tilt: number; lit: number };

export function createMachine(canvas: HTMLCanvasElement, picture: string, words: { units: string[]; app: string[] }, font: string, changed: () => void) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  const scene = new Scene(), camera = new PerspectiveCamera(30, 1, 0.5, 60);
  const size = new Vector2(1, 1), trash: { dispose(): void }[] = [];
  const keep = <T extends { dispose(): void }>(item: T) => { trash.push(item); return item; };

  const line = keep(new LineMaterial({ color: INK, linewidth: 2.2, toneMapped: false }));
  const thin = keep(new LineMaterial({ color: INK, linewidth: 1.2, toneMapped: false }));
  const pixel = { value: 1 };
  // White paper. The sides that turn away from the light get thin lines.
  const paper = keep(new ShaderMaterial({
    uniforms: { pixel }, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
    vertexShader: "varying vec3 way; void main() { way = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `
      varying vec3 way; uniform float pixel;
      void main() {
        float light = dot(normalize(way), normalize(vec3(-0.35, 0.62, 0.8))), at = (gl_FragCoord.x - gl_FragCoord.y) / pixel;
        vec3 color = mix(vec3(0.992, 0.86, 0.885), vec3(1.0), smoothstep(0.28, 0.42, light));
        float stripe = smoothstep(0.62, 0.78, abs(fract(at / 7.0) - 0.5) * 2.0) * (1.0 - smoothstep(0.05, 0.2, light));
        gl_FragColor = vec4(mix(color, vec3(0.137, 0.125, 0.412), stripe * 0.85), 1.0);
      }`,
  }));
  // The outline: the same shape a little bigger, seen from behind.
  const outline = keep(new ShaderMaterial({
    uniforms: { size: { value: size }, pixel }, side: BackSide,
    vertexShader: `
      attribute vec3 soft; uniform vec2 size; uniform float pixel;
      void main() {
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0), q = projectionMatrix * modelViewMatrix * vec4(position + soft * 0.01, 1.0);
        vec2 way = (q.xy / q.w - p.xy / p.w) * size;
        p.xy += normalize(way + 1e-5) * 2.4 * pixel / size * 2.0 * p.w;
        gl_Position = p;
      }`,
    fragmentShader: "void main() { gl_FragColor = vec4(0.137, 0.125, 0.412, 1.0); }",
  }));
  const soften = (shape: BufferGeometry) => {
    const { position, normal } = shape.attributes, sums = new Map<string, Vector3>(), soft = new Float32Array(position.count * 3);
    const key = (i: number) => `${position.getX(i).toFixed(3)} ${position.getY(i).toFixed(3)} ${position.getZ(i).toFixed(3)}`;
    for (let i = 0; i < position.count; i++) { const sum = sums.get(key(i)) ?? new Vector3(); sum.add(new Vector3().fromBufferAttribute(normal, i)); sums.set(key(i), sum); }
    for (let i = 0; i < position.count; i++) sums.get(key(i))!.clone().normalize().toArray(soft, i * 3);
    shape.setAttribute("soft", new BufferAttribute(soft, 3));
    return shape;
  };
  /** A solid thing with ink lines. */
  const solid = (shape: BufferGeometry, [x, y, z] = [0, 0, 0], corner = 32) => {
    const group = new Group(), edges = keep(new EdgesGeometry(keep(soften(shape)), corner));
    group.add(new Mesh(shape, outline), new Mesh(shape, paper), new LineSegments2(keep(new LineSegmentsGeometry().fromEdgesGeometry(edges)), line));
    group.position.set(x, y, z);
    return group;
  };
  const block = (w: number, h: number, d: number, r: number, at?: number[], hole?: [number, number, number]) => {
    const shape = new ExtrudeGeometry(plate(w, h, r, hole), { depth: d, bevelEnabled: false, curveSegments: 8 }); shape.translate(0, 0, -d / 2);
    return solid(shape, at as [number, number, number]);
  };
  const drum = (r: number, h: number, at?: number[]) => solid(new CylinderGeometry(r, r, h, 48), at as [number, number, number]);
  const strokes = (list: number[][], z: number) => new LineSegments2(keep(new LineSegmentsGeometry().setPositions(list.flatMap(([a, b, c, d]) => [a, b, z, c, d, z]))), thin);
  const print = (w: number, h: number, px: number, draw: (pen: CanvasRenderingContext2D, w: number, h: number) => void) => {
    const page = document.createElement("canvas"); page.width = w * px; page.height = h * px;
    const pen = page.getContext("2d")!; pen.scale(px, px); pen.fillStyle = pen.strokeStyle = INK; pen.lineJoin = pen.lineCap = "round"; draw(pen, w, h);
    const texture = keep(new CanvasTexture(page)); texture.colorSpace = SRGBColorSpace; texture.anisotropy = 8;
    return new Mesh(keep(new PlaneGeometry(w, h)), keep(new MeshBasicMaterial({ map: texture, transparent: true, toneMapped: false })));
  };

  /** Each part has its place in the product, and a place when everything is apart. A later part arrives later. */
  const parts: { item: Object3D; rest: Vector3; away: Vector3; late: number }[] = [];
  const add = (item: Object3D, away: number[], late: number, parent: Object3D = scene) => { parent.add(item); parts.push({ item, rest: item.position.clone(), away: new Vector3(...away), late }); return item; };

  // The website: a monitor.
  const monitor = new Group(); monitor.position.set(0, 1.62, -0.1); scene.add(monitor);
  const foot = block(1.3, 0.8, 0.08, 0.2, [0, -1.58, 0]); foot.rotation.x = -Math.PI / 2;
  add(foot, [0, 0, 0], 0, monitor);
  add(block(0.34, 0.62, 0.1, 0.03, [0, -1.28, -0.12]), [0, 0, -0.5], 0.05, monitor);
  add(block(3.3, 2.32, 0.1, 0.1, [0, 0, -0.09]), [0, 0.12, -1], 0.1, monitor);
  const board = block(2.9, 1.96, 0.03, 0.05, [0, 0, -0.02]);
  board.add(strokes([[-1.2, 0.7, -0.3, 0.7], [-0.3, 0.7, 0, 0.4], [0, 0.4, 1.2, 0.4], [-1.2, 0.5, -0.5, 0.5], [-0.5, 0.5, -0.5, -0.6], [-0.5, -0.6, 0.9, -0.6], [-1.2, -0.75, 0.3, -0.75], [0.5, 0.2, 1.1, 0.2], [0.5, 0.2, 0.5, -0.3], [0.5, -0.3, 1.1, -0.3], [1.1, -0.3, 1.1, 0.2], [-1.2, 0.2, -0.8, 0.2], [-0.8, 0.2, -0.8, -0.4]], 0.017));
  add(board, [0, 0.12, -0.42], 0.18, monitor);
  const texture = keep(new TextureLoader().load(picture, () => changed())); texture.colorSpace = NoColorSpace; texture.anisotropy = 8; texture.magFilter = LinearFilter;
  const glass = keep(new ShaderMaterial({
    uniforms: { picture: { value: texture }, real: { value: 0 } },
    vertexShader: "varying vec2 at; void main() { at = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `
      varying vec2 at; uniform sampler2D picture; uniform float real;
      float grey(vec2 p) { return dot(texture2D(picture, p).rgb, vec3(0.3, 0.59, 0.11)); }
      void main() {
        // The drawing is made from the real picture: a line at every edge.
        vec2 d = max(vec2(0.0009, 0.0013), fwidth(at) * 0.75);
        float x = grey(at + vec2(d.x, 0.0)) - grey(at - vec2(d.x, 0.0)), y = grey(at + vec2(0.0, d.y)) - grey(at - vec2(0.0, d.y));
        vec3 drawing = mix(vec3(1.0), vec3(0.137, 0.125, 0.412), smoothstep(0.1, 0.38, length(vec2(x, y))));
        float line = 1.0 - real, there = step(line, at.y);
        vec3 color = mix(drawing, texture2D(picture, at).rgb, there);
        float mark = (1.0 - smoothstep(0.004, 0.007, abs(at.y - line))) * step(0.002, real) * step(real, 0.998);
        gl_FragColor = vec4(mix(color, vec3(0.902, 0.2, 0.071), mark), 1.0);
      }`,
  }));
  const sheet = new Group(); sheet.add(block(3.06, 2.1, 0.02, 0.03)); const view = new Mesh(keep(new PlaneGeometry(3.04, 2.08)), glass); view.position.z = 0.014; sheet.add(view); sheet.position.z = 0.03;
  add(sheet, [0, 0.12, 0.3], 0.26, monitor);
  add(block(3.3, 2.32, 0.08, 0.1, [0, 0, 0.02], [3.02, 2.06, 0.05]), [0, 0.12, 1.15], 0.34, monitor);

  // The app: a phone.
  const phone = new Group(); phone.position.set(-2.35, 0.98, 0.55); phone.rotation.set(-0.16, 0.42, 0); scene.add(phone);
  add(block(0.9, 1.84, 0.07, 0.15, [0, 0, -0.04]), [-0.1, 0, -0.55], 0.12, phone);
  add(block(0.6, 0.9, 0.05, 0.05, [0, -0.2, -0.01]), [-0.03, 0, -0.16], 0.2, phone);
  const face = block(0.9, 1.84, 0.05, 0.15, [0, 0, 0.02]);
  const lit = print(0.82, 1.76, 460, (pen, w) => {
    pen.lineWidth = 0.009; pen.beginPath(); pen.roundRect(0.3, 0.07, 0.22, 0.055, 0.03); pen.fill();
    pen.font = `700 0.105px ${font}`; pen.fillText(words.app[0], 0.09, 0.3, w - 0.18);
    for (let i = 0; i < 3; i++) { pen.beginPath(); pen.roundRect(0.09, 0.4 + i * 0.29, w - 0.18, 0.24, 0.04); pen.stroke(); pen.beginPath(); pen.roundRect(0.13, 0.44 + i * 0.29, 0.16, 0.16, 0.03); pen.stroke(); pen.beginPath(); pen.moveTo(0.35, 0.49 + i * 0.29); pen.lineTo(0.62 - i * 0.05, 0.49 + i * 0.29); pen.moveTo(0.35, 0.56 + i * 0.29); pen.lineTo(0.5 + i * 0.03, 0.56 + i * 0.29); pen.stroke(); }
    pen.beginPath(); pen.roundRect(0.09, 1.42, w - 0.18, 0.2, 0.06); pen.fill(); pen.fillStyle = "#fff"; pen.textAlign = "center"; pen.font = `600 0.085px ${font}`; pen.fillText(words.app[1], w / 2, 1.55, w - 0.24);
  });
  lit.position.z = 0.0275; face.add(lit);
  add(face, [0.12, 0, 0.5], 0.28, phone);

  // The server: a case with four drawers.
  const server = new Group(); server.position.set(2.55, 1.16, 0); scene.add(server);
  add(block(1.36, 2.3, 0.06, 0.05, [0, 0, -0.55]), [0, 0, -0.5], 0.08, server);
  for (const x of [-1, 1]) add(block(0.05, 2.3, 1.1, 0.02, [x * 0.655, 0, 0]), [x * 0.42, 0, 0], 0.14, server);
  for (const y of [-1, 1]) add(block(1.3, 0.05, 1.1, 0.02, [0, y * 1.125, 0]), [0, y * 0.3 + 0.1, 0], 0.18, server);
  const lamps = words.units.map((unit, index) => {
    const drawer = block(1.22, 0.5, 1, 0.04, [0, 0.82 - index * 0.545, 0.06]);
    const name = print(1.1, 0.4, 420, (pen) => { pen.font = `600 0.17px ${font}`; pen.textBaseline = "middle"; pen.fillText(unit, 0.05, 0.21, 0.8); });
    name.position.z = 0.502; drawer.add(name);
    const lamp = new Mesh(keep(new SphereGeometry(0.055, 20, 14)), keep(new MeshBasicMaterial({ color: PAPER, toneMapped: false }))), ring = new Mesh(keep(new SphereGeometry(0.075, 20, 14)), keep(new MeshBasicMaterial({ color: INK, toneMapped: false })));
    ring.scale.z = 0.2; ring.position.set(0.45, 0, 0.5); lamp.scale.z = 0.4; lamp.position.set(0.45, 0, 0.51); drawer.add(ring, lamp);
    add(drawer, [0, 0, 0.55 + ((index * 3) % 4) * 0.34], 0.2 + index * 0.05, server);
    return lamp.material as MeshBasicMaterial;
  });

  // The data: three discs.
  const data = new Group(); data.position.set(4.25, 0, 0.2); scene.add(data);
  for (let i = 0; i < 3; i++) add(drum(0.52, 0.36, [0, 0.19 + i * 0.38, 0]), [0, 0.16 + i * 0.42, 0], 0.12 + i * 0.09, data);

  // The cables. The red signal runs in them.
  const cables = [[[-2.3, 0.05, 0.2], [-2.0, 0.05, -0.8], [0.6, 0.05, -1.05], [2.1, 0.05, -0.9], [2.4, 0.25, -0.6]], [[0.2, 0.4, -0.25], [0.7, 0.06, -0.55], [1.6, 0.05, 0.35], [1.85, 0.25, 0.2], [1.92, 0.4, 0.1]], [[3.2, 0.3, 0.2], [3.42, 0.06, 0.45], [3.6, 0.05, 0.6], [3.78, 0.14, 0.35]]].map((points) => {
    const shape = keep(new TubeGeometry(new CatmullRomCurve3(points.map(([x, y, z]) => new Vector3(x, y, z))), 90, 0.024, 8));
    const material = keep(new ShaderMaterial({
      uniforms: { signal: { value: -1 }, there: { value: 0 }, from: { value: 0 } },
      vertexShader: "varying vec2 at; void main() { at = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "varying vec2 at; uniform float signal, there, from; void main() { if (at.x > there || at.x < from) discard; float hot = smoothstep(0.17, 0.12, abs(at.x - signal)); gl_FragColor = vec4(mix(vec3(0.137, 0.125, 0.412), vec3(0.902, 0.2, 0.071), hot), 1.0); }",
    }));
    scene.add(new Mesh(shape, material));
    return material.uniforms;
  });

  let width = 1, height = 1;
  const resize = () => {
    width = canvas.clientWidth; height = canvas.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(window.devicePixelRatio, 2);
    renderer.setPixelRatio(ratio); renderer.setSize(width, height, false); size.set(width * ratio, height * ratio); pixel.value = ratio;
    camera.aspect = width / height;
    line.linewidth = width < 700 ? 1.7 : 2.2;
  };

  return {
    resize,
    draw({ step, apart, real, signal, tilt, lit: on }: Look) {
      const small = width < 900 && height > width * 0.9, list = small ? SMALL : WIDE, index = Math.min(list.length - 2, Math.floor(step)), t = ease(step - index), a = list[index], b = list[index + 1];
      const far = mix(a.far, b.far, t) * (small ? 1 : Math.max(1, 1.5 / camera.aspect)) + Math.sin(t * Math.PI) * 1.1, turn = mix(a.turn, b.turn, t) + tilt, up = mix(a.up, b.up, t);
      const at = new Vector3(...a.at).lerp(new Vector3(...b.at), t);
      camera.position.set(at.x + Math.sin(turn) * Math.cos(up) * far, at.y + Math.sin(up) * far, at.z + Math.cos(turn) * Math.cos(up) * far); camera.lookAt(at);
      camera.setViewOffset(width, height, width * (0.5 - mix(a.x, b.x, t)), height * (0.5 - mix(a.y, b.y, t)), width, height);
      for (const { item, rest, away, late } of parts) { const go = ease(clamp((1 - apart) * 1.45 - late)); item.position.copy(rest).addScaledVector(away, 1 - go); }
      glass.uniforms.real.value = real;
      // The part you look at is alone, so nothing is behind the words.
      const web = ease(step - 1), work = ease(step - 2), app = ease(step) * (1 - web);
      phone.position.x = -2.35 - web * 5.5; phone.visible = web < 0.99;
      monitor.position.set(-work * 6.5, 1.62, -0.1 - app * 5); monitor.visible = work < 0.99;
      cables.forEach((uniforms, i) => { uniforms.there.value = apart > 0.98 ? 0 : clamp((1 - apart) * 2.2 - 1 - i * 0.12) * 1.01; uniforms.from.value = i === 2 ? 0 : Math.max(work, i === 0 ? web : 0) * (i === 0 ? 0.93 : 0.62); uniforms.signal.value = signal <= 0 ? -1 : i === 2 ? signal * 3.2 - 1.9 : signal * 2.4 - 0.2; });
      lamps.forEach((lamp, i) => lamp.color.set(on > (i + 0.5) / (lamps.length + 0.5) ? SIGNAL : PAPER));
      renderer.render(scene, camera);
    },
    stop() { trash.forEach((item) => item.dispose()); renderer.dispose(); },
  };
}

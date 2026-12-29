import { CanvasTexture, CylinderGeometry, DirectionalLight, ExtrudeGeometry, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, NeutralToneMapping, NoColorSpace, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, ShaderMaterial, ShadowMaterial, Shape, ShapeGeometry, TextureLoader, VideoTexture, WebGLRenderer, type Texture } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { clamp, ease } from "../v8/scroll";
import { OTHER, PIECES } from "./pieces";

/* The phone in real 3D. It has the same place and turn as the CSS phone, so the two can take over from each other. One unit is the width of the phone. */
const TALL = 838 / 400, EDGE = 0.036, DEPTH = 0.078;
/** The distance of the eye, in pixels. Keep it the same as `perspective` in v10.css. */
const EYE = 1500;
/** Where the pieces stay around the phone: x, y, z, size. On a small screen the words are above and below, so the pieces stay at the sides. */
const WIDE = [[-0.6, 0.93, 0.2, 0.3], [0.66, 0.96, -0.3, 0.3], [-0.68, -0.8, 0.22, 0.4], [0.68, -0.9, 0.16, 0.34], [0.14, -1.03, 0.42, 0.25], [-0.62, 0.02, -0.34, 0.2], [0.5, -0.6, 0.32, 0.17]];
const SMALL = [[-0.6, 0.86, 0.2, 0.26], [0.64, 0.93, -0.2, 0.26], [-0.62, -0.66, 0.22, 0.34], [0.6, -0.74, 0.2, 0.3], [0.3, 1.03, 0.3, 0.15], [-0.68, 0.16, -0.3, 0.22], [0.52, -0.42, 0.3, 0.17]];

export type Pose = { x: number; turnX: number; turnY: number; turnZ: number; size: number };
export type View = {
  pose: Pose; small: boolean;
  /** The two games on the screen, and how far the second has come. */
  old: number; next: number; move: number; few: boolean;
  /** How much of the pieces of each game is out of the phone, from 0 to 1. */
  out: number[];
  /** 1 when the pieces come from one scene to the next: they fly wider. */
  wide: number; time: number;
};

const sheet = (w: number, h: number, r: number) => {
  const shape = new Shape(), x = w / 2, y = h / 2;
  shape.moveTo(-x + r, -y); shape.lineTo(x - r, -y); shape.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  shape.lineTo(x, y - r); shape.absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  shape.lineTo(-x + r, y); shape.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  shape.lineTo(-x, -y + r); shape.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  return shape;
};

export function createStage(canvas: HTMLCanvasElement, phone: HTMLElement, ids: string[], videos: HTMLVideoElement[], pictures: string[], slow: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.toneMapping = NeutralToneMapping; renderer.shadowMap.enabled = true;
  const scene = new Scene(), camera = new PerspectiveCamera();
  const maker = new PMREMGenerator(renderer), room = new RoomEnvironment();
  scene.environment = maker.fromScene(room, 0.03).texture; scene.environmentIntensity = 0.62; maker.dispose(); room.dispose();
  const sun = new DirectionalLight("#fff1e4", 2.5);
  sun.position.set(-2.2, 3.4, 4.2); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); sun.shadow.radius = 5; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.012;
  Object.assign(sun.shadow.camera, { left: -1.7, right: 1.7, top: 1.7, bottom: -1.7, near: 1, far: 9 });
  scene.add(sun, new HemisphereLight("#ffffff", "#b9a6ee", 0.75));

  // The phone: a metal body, black glass, and the screen.
  const body = new Group(); scene.add(body);
  const bevel = 0.014, metal = new MeshPhysicalMaterial({ color: "#a18fc0", metalness: 0.92, roughness: 0.26 });
  const shell = new ExtrudeGeometry(sheet(1 - bevel * 2, TALL - bevel * 2, 0.155 - bevel), { depth: DEPTH - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 24 });
  shell.translate(0, 0, -DEPTH + bevel);
  const case3d = new Mesh(shell, metal); case3d.castShadow = true; case3d.receiveShadow = true; body.add(case3d);
  for (const [x, y, h] of [[-0.5, 0.52, 0.09], [-0.5, 0.33, 0.17], [-0.5, 0.11, 0.17], [0.5, 0.3, 0.27]]) {
    const key = new Mesh(new CylinderGeometry(0.016, 0.016, h, 14), metal); key.position.set(x, y, -DEPTH / 2); key.scale.x = 0.7; body.add(key);
  }
  const glass = new Mesh(new ShapeGeometry(sheet(1 - 0.02, TALL - 0.02, 0.145), 24), new MeshPhysicalMaterial({ color: "#0f0619", roughness: 0.12, clearcoat: 1 })); glass.position.z = 0.001; body.add(glass);

  const flat = (texture: Texture) => { texture.colorSpace = NoColorSpace; texture.generateMipmaps = false; return texture; };
  const loader = new TextureLoader();
  let changed = () => {};
  const stills = pictures.map((url) => flat(loader.load(url, () => changed()))), films = videos.map((video) => flat(new VideoTexture(video))), old = flat(new CanvasTexture(slow));
  const w = 1 - EDGE * 2, h = TALL - EDGE * 2;
  const display = new ShaderMaterial({
    uniforms: { one: { value: stills[0] }, two: { value: stills[0] }, move: { value: 0 }, shine: { value: 0 } }, transparent: true,
    vertexShader: "varying vec2 at; void main() { at = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `
      varying vec2 at; uniform sampler2D one, two; uniform float move, shine;
      float box(vec2 p, vec2 size, float r) { vec2 q = abs(p) - size + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
      void main() {
        vec2 size = vec2(${w.toFixed(4)}, ${h.toFixed(4)}), p = (at - 0.5) * size;
        vec3 color = at.y < move ? texture2D(two, vec2(at.x, at.y + 1.0 - move)).rgb : texture2D(one, vec2(at.x, at.y - move)).rgb;
        float line = at.x * 0.55 + at.y - 1.05 + shine;
        color += (smoothstep(0.0, 0.004, line) * smoothstep(0.34, 0.1, line)) * 0.085;
        float hole = box(p - vec2(0.0, size.y * 0.5 - 0.073), vec2(size.x * 0.145, 0.039), 0.039);
        color = mix(vec3(0.059, 0.024, 0.098), color, smoothstep(0.0, 0.004, hole));
        float edge = box(p, size * 0.5, 0.122), soft = fwidth(edge);
        gl_FragColor = vec4(color, 1.0 - smoothstep(-soft, soft, edge));
      }`,
  });
  const screen = new Mesh(new PlaneGeometry(w, h), display); screen.position.z = 0.003; body.add(screen);
  // The pieces throw a soft shadow on the screen.
  const shade = new Mesh(new ShapeGeometry(sheet(w, h, 0.122), 24), new ShadowMaterial({ opacity: 0.34, color: "#1b0838" })); shade.position.z = 0.006; shade.receiveShadow = true; body.add(shade);

  // The soft shadow behind the phone.
  const dot = document.createElement("canvas"); dot.width = 128; dot.height = 256;
  const pen = dot.getContext("2d")!; pen.filter = "blur(18px)"; pen.fillStyle = "#28123f"; pen.beginPath(); pen.roundRect(36, 40, 56, 176, 20); pen.fill();
  const cloud = new Mesh(new PlaneGeometry(2.3, 3.5), new MeshBasicMaterial({ map: new CanvasTexture(dot), transparent: true, opacity: 0.3, depthWrite: false, toneMapped: false })); cloud.position.set(0.16, -0.16, -0.5); body.add(cloud);

  // The pieces of every game.
  const sets = ids.map((id) => (PIECES[id] ?? OTHER).map((make, index) => {
    const piece = make(); piece.visible = false; scene.add(piece);
    return { piece, turn: 0.5 + ((index * 7) % 5) * 0.42, way: index % 2 ? 1 : -1 };
  }));

  let unit = 1;
  const resize = () => {
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return;
    unit = phone.offsetWidth;
    // The middle of the CSS phone, without its turn, seen from the canvas.
    let x = phone.offsetWidth / 2, y = phone.offsetHeight / 2;
    for (let item: HTMLElement | null = phone; item && item !== canvas.offsetParent; item = item.offsetParent as HTMLElement | null) { x += item.offsetLeft; y += item.offsetTop; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, width < 700 ? 2 : 1.75)); renderer.setSize(width, height, false);
    const far = EYE / unit;
    camera.fov = (Math.atan(height / 2 / EYE) * 360) / Math.PI; camera.aspect = width / height; camera.near = far * 0.4; camera.far = far + 4; camera.position.z = far;
    camera.setViewOffset(width, height, width / 2 - x, height / 2 - y, width, height);
  };
  const film = (index: number) => (videos[index].readyState > 1 ? films[index] : stills[index]);

  return {
    resize,
    onChange(call: () => void) { changed = call; },
    draw({ pose, small, old: first, next, move, few, out, wide, time }: View) {
      const deg = Math.PI / 180;
      body.position.x = pose.x / unit; body.rotation.set(-pose.turnX * deg, pose.turnY * deg, -pose.turnZ * deg); body.scale.setScalar(pose.size);
      if (few) old.needsUpdate = true;
      display.uniforms.one.value = few ? old : film(first); display.uniforms.two.value = few ? old : film(next); display.uniforms.move.value = first === next ? 0 : move;
      display.uniforms.shine.value = pose.turnY * 0.016 + pose.turnX * 0.01;
      const spots = small ? SMALL : WIDE;
      sets.forEach((set, game) => set.forEach(({ piece, turn, way }, index) => {
        // One after the other: each piece starts a little later.
        const t = clamp(out[game] * 1.7 - index * 0.1), go = ease(t);
        piece.visible = t > 0.001;
        if (!piece.visible) return;
        const [x, y, z, size] = spots[index % spots.length], far = 1 + wide * 0.42;
        piece.position.set(x * far * (0.15 + go * 0.85) + body.position.x, y * (1 - wide * 0.2) * (0.3 + go * 0.7) + Math.sin(time * 0.9 + index * 1.9) * 0.022 * go, z * go + Math.sin(go * Math.PI) * 0.34 + wide * 0.4 - (1 - go) * 0.12);
        piece.scale.setScalar(size * Math.min(1, go * 1.15) * (1 + wide * 0.35));
        piece.rotation.set(0.28 + Math.sin(time * 0.5 + index) * 0.16, way * (0.55 + Math.sin(time * 0.45 * turn + index) * 0.5 + (1 - go) * 3.4), way * 0.16 + Math.sin(time * 0.6 + index * 2) * 0.08);
      }));
      renderer.render(scene, camera);
    },
    stop() {
      scene.traverse((item) => { if (item instanceof Mesh) { item.geometry.dispose(); (item.material as MeshBasicMaterial).dispose(); } });
      [...stills, ...films, old].forEach((texture) => texture.dispose());
      scene.environment?.dispose(); renderer.dispose();
    },
  };
}
export type Stage = ReturnType<typeof createStage>;

import {
  Box3, BufferAttribute, BufferGeometry, CanvasTexture, Color, DirectionalLight, EdgesGeometry, Group, HemisphereLight, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, MeshBasicMaterial, MeshDepthMaterial, MeshStandardMaterial,
  NeutralToneMapping, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, RGBADepthPacking, Scene, ShaderMaterial, Vector2, Vector3, WebGLRenderer, type AnimationClip, type Object3D, type WebGLProgramParametersWithUniforms,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { Look } from "./plan";

/* A world is one .glb file. Parts that do not move are joined into one mesh, so each world is only a few draw calls.
   The shader does the rest: parts fall into place, and the colours come over them. */
const CLAY = "#fff8f2", INK = "#3b0d1f", VIEW = 17, FAR = 60, TURN = -0.62;

const uniforms = () => ({ uBlocks: { value: 1 }, uColours: { value: 1 }, uFocus: { value: 0 }, uEarly: { value: 0 }, uPart: { value: -1 }, uTime: { value: 0 }, uTall: { value: 1 }, uWide: { value: 1 }, uClay: { value: new Color(CLAY) } });
type Uniforms = ReturnType<typeof uniforms>;

const ORDER = /* glsl */ `
  uniform float uBlocks, uTime, uTall, uWide;
  float placeOf(vec3 c) { return clamp(c.y / uTall * 0.55 + (c.x - c.z) / uWide * 0.2 + 0.2 + fract(sin(dot(c.xz, vec2(12.9, 78.2))) * 43758.5) * 0.12, 0.0, 1.0); }
`;
const MOVE = /* glsl */ `
  vec3 middle = _part.xyz * 0.001;
  #ifdef STILL
    if (_part.w > 0.5 && _part.w < 1.5) { float a = uTime * 2.4 + middle.x * 0.7; vec2 q = transformed.xz - middle.xz; transformed.xz = middle.xz + vec2(q.x * cos(a) + q.y * sin(a), q.y * cos(a) - q.x * sin(a)); }
    float come = clamp(uBlocks * 1.75 - placeOf(middle) * 0.75, 0.0, 1.0), rest = 1.0 - come;
    float grow = clamp(come * 3.0, 0.0, 1.0);
    transformed = middle + (transformed - middle) * grow;
    transformed.y += rest * rest * uWide * 0.2;
  #endif
`;

function inject(shader: WebGLProgramParametersWithUniforms, own: Uniforms) {
  Object.assign(shader.uniforms, own);
  shader.vertexShader = shader.vertexShader.replace("#include <common>", `#include <common>\nattribute vec4 _part;\n${ORDER}\nvarying float vTag; varying vec3 vSpot;`).replace("#include <begin_vertex>", `#include <begin_vertex>\n${MOVE}\nvTag = _part.w; vSpot = transformed;`);
}
function paint(own: Uniforms, still: boolean) {
  const material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0 });
  material.defines = { ...material.defines, ...(still ? { STILL: "" } : {}) };
  material.onBeforeCompile = (shader) => {
    inject(shader, own);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float uColours, uFocus, uEarly, uPart, uWide; uniform vec3 uClay; varying float vTag; varying vec3 vSpot;")
      .replace("#include <color_fragment>", /* glsl */ `
        float edge = vSpot.x / uWide + 0.5 + sin(vSpot.z * 0.9 + vSpot.y * 0.7) * 0.02;
        float painted = smoothstep(0.0, 0.03, uColours * 1.12 - 0.04 - edge ${still ? "" : "* 0.0 - 0.45"});
        float mine = abs(vTag - uPart) < 0.5 ? 1.0 : 0.0;
        diffuseColor.rgb *= mix(uClay * 1.14, vColor.rgb, max(painted * (1.0 - uFocus * (1.0 - mine)), mine * uEarly)) * mix(0.34, 1.0, vColor.a);`);
  };
  material.customProgramCacheKey = () => `v11${still}`;
  return material;
}
function shadow(own: Uniforms) {
  const material = new MeshDepthMaterial({ depthPacking: RGBADepthPacking });
  material.defines = { ...material.defines, STILL: "" };
  material.onBeforeCompile = (shader) => inject(shader, own);
  return material;
}

/** Lines with a real width. Each one is a thin flat shape that always looks at you. */
function draw(points: ArrayLike<number>, size: { value: Vector2 }, tall: number, wide: number) {
  const geometry = new InstancedBufferGeometry(), count = points.length / 6, from = new Float32Array(count * 3), to = new Float32Array(count * 3);
  for (let index = 0; index < count; index++) for (let k = 0; k < 3; k++) { from[index * 3 + k] = points[index * 6 + k]; to[index * 3 + k] = points[index * 6 + 3 + k]; }
  geometry.setAttribute("position", new BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  geometry.setAttribute("from", new InstancedBufferAttribute(from, 3)); geometry.setAttribute("to", new InstancedBufferAttribute(to, 3));
  geometry.instanceCount = count;
  const material = new ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uLines: { value: 0 }, uSize: size, uTall: { value: tall }, uWide: { value: wide }, uWidth: { value: 1.5 }, uBlocks: { value: 0 }, uTime: { value: 0 }, uInk: { value: new Color(INK).convertLinearToSRGB() } },
    vertexShader: `attribute vec3 from, to; uniform float uLines, uWidth; uniform vec2 uSize; ${ORDER}
      void main() {
        float k = clamp(uLines * 1.6 - placeOf(from) * 0.6, 0.0, 1.0);
        vec4 a = projectionMatrix * modelViewMatrix * vec4(from, 1.0), b = projectionMatrix * modelViewMatrix * vec4(mix(from, to, k), 1.0);
        vec2 d = (b.xy / b.w - a.xy / a.w) * uSize; d = length(d) > 0.0001 ? normalize(d) : vec2(1.0, 0.0);
        vec4 p = mix(a, b, position.x); p.xy += vec2(-d.y, d.x) * position.y * uWidth / uSize * p.w * step(0.001, k); p.z -= 0.0004 * p.w; gl_Position = p;
      }`,
    fragmentShader: "uniform vec3 uInk; void main() { gl_FragColor = vec4(uInk, 0.92); }",
  });
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false; mesh.renderOrder = 2;
  return { mesh, material };
}

type Film = { long: number; tracks: { object: Object3D; property: "position" | "quaternion" | "scale"; at: { evaluate: (time: number) => ArrayLike<number> } }[] };
const film = (clip: AnimationClip | undefined, root: Object3D): Film => ({
  long: clip?.duration ?? 1,
  tracks: (clip?.tracks ?? []).map((track) => {
    const dot = track.name.lastIndexOf(".");
    // The loader gives every track a way to read it at any time.
    return { object: root.getObjectByName(track.name.slice(0, dot))!, property: track.name.slice(dot + 1) as "position", at: (track as unknown as { createInterpolant: (result?: unknown) => Film["tracks"][0]["at"] }).createInterpolant(undefined) };
  }).filter(({ object }) => object),
});
const show = ({ long, tracks }: Film, part: number) => tracks.forEach(({ object, property, at }) => { object[property].fromArray(at.evaluate(part * long) as unknown as number[]); });

/** Files made by other programs have no `_part`. Then every mesh is one part. */
function withParts(mesh: Mesh) {
  const geometry = mesh.geometry as BufferGeometry;
  if (!geometry.attributes._part) {
    geometry.computeBoundingBox();
    const box = geometry.boundingBox!, middle = box.getCenter(new Vector3()), count = geometry.attributes.position.count, data = new Float32Array(count * 4);
    for (let index = 0; index < count; index++) data.set([middle.x * 1000, box.min.y * 1000, middle.z * 1000, 0], index * 4);
    geometry.setAttribute("_part", new BufferAttribute(data, 4));
  }
  if (!geometry.attributes.color) {
    const { color } = mesh.material as MeshStandardMaterial, count = geometry.attributes.position.count, data = new Float32Array(count * 4);
    for (let index = 0; index < count; index++) data.set([color.r, color.g, color.b, 1], index * 4);
    geometry.setAttribute("color", new BufferAttribute(data, 4));
  }
}

async function load(url: string, size: { value: Vector2 }, blob: CanvasTexture) {
  const { scene: file, animations } = await new GLTFLoader().loadAsync(url);
  const root = file.getObjectByName("world") ?? file, own = uniforms(), solid = paint(own, true), moving = paint(own, false), dark = shadow(own), hold = new Group();
  root.updateMatrixWorld(true);
  // A scene from Unity or Blender: what its animation moves stays loose, and the rest becomes solid parts.
  const ready = Boolean(root.getObjectByName("lines"));
  if (!ready) {
    animations.flatMap(({ tracks }) => tracks).forEach(({ name }) => { const item = root.getObjectByName(name.slice(0, name.lastIndexOf("."))); if (item && item !== root) item.userData.live = true; });
    const loose = (item: Object3D | null): boolean => Boolean(item && (item.userData.live || loose(item.parent))), solids: Mesh[] = [];
    root.traverse((item) => { if (item instanceof Mesh && !loose(item)) solids.push(item); });
    solids.forEach((item) => { const copy = new Mesh(item.geometry.clone().applyMatrix4(item.matrixWorld), item.material); item.removeFromParent(); [...item.children].forEach((child) => root.attach(child)); file.attach(copy); });
  }
  const top = ready ? root : file;
  const box = new Box3(), tags: string[] = root.userData.tags ?? [], still: Mesh[] = [], loose: Object3D[] = [];
  let points: ArrayLike<number> = [];
  top.traverse((item) => {
    if (item.name === "lines") { points = ((item as Mesh).geometry as BufferGeometry).attributes.position.array; item.visible = false; return; }
    if (item.userData.live && !item.parent?.userData.live) loose.push(item);
    if (!(item instanceof Mesh)) return;
    withParts(item);
    let live = false;
    for (let parent: Object3D | null = item; parent; parent = parent.parent) live ||= Boolean(parent.userData.live);
    item.material = live ? moving : solid; item.castShadow = item.receiveShadow = true; item.frustumCulled = false;
    if (!live) { item.customDepthMaterial = dark; still.push(item); box.expandByObject(item); }
  });
  if (!points.length) points = still.flatMap((item) => [...new EdgesGeometry(item.geometry, 30).attributes.position.array]);
  const middle = box.getCenter(new Vector3()), span = box.getSize(new Vector3()), round = Math.hypot(span.x, span.z) / 2, tall = span.y;
  own.uTall.value = tall; own.uWide.value = Math.max(span.x, span.z);
  // Hides the lines behind walls while there are only lines.
  const mask = new Group(), nothing = new MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 });
  still.forEach((item) => { const copy = new Mesh(item.geometry, nothing); copy.applyMatrix4(item.matrixWorld); copy.renderOrder = 1; copy.frustumCulled = false; mask.add(copy); });
  const lines = draw(points, size, tall, own.uWide.value);
  // Every moving part gets a holder, so it can grow when the blocks come.
  const holders = loose.map((item) => { const holder = new Group(); item.parent!.add(holder); holder.add(item); return holder; });
  const under = new Mesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false, color: INK }));
  under.scale.set(span.x * 1.5, 1, span.z * 1.5); under.position.y = box.min.y - own.uWide.value * 0.07;
  hold.add(top, mask, lines.mesh, under);
  hold.position.set(-middle.x, -(box.min.y + tall * 0.42), -middle.z);
  const turn = new Group(); turn.add(hold);
  return { turn, own, mask, lines, holders, under, tags, round, story: film(animations.find(({ name }) => name === "story"), root), play: film(animations.find(({ name }) => name === "play") ?? (ready ? undefined : animations[0]), root), since: 0, inStory: false };
}

export type World = { draw: (looks: (Look | null)[], options: { time: number; tilt: number }) => void; resize: () => void; stop: () => void };

export async function createWorld(canvas: HTMLCanvasElement, urls: string[]): Promise<World> {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.toneMapping = NeutralToneMapping; renderer.toneMappingExposure = 0.98;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene(), camera = new PerspectiveCamera(VIEW, 1, 1, 160), size = { value: new Vector2(1, 1) };
  const room = new PMREMGenerator(renderer); scene.environment = room.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.4; room.dispose();
  const up = 0.52; camera.position.set(0, Math.sin(up) * FAR, Math.cos(up) * FAR); camera.lookAt(0, 0, 0); camera.updateMatrixWorld();
  const right = new Vector3().setFromMatrixColumn(camera.matrixWorld, 0), above = new Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
  const sun = new DirectionalLight("#fff0de", 2.75); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; sun.shadow.radius = 3;
  scene.add(sun, sun.target, new HemisphereLight("#ffffff", "#e79a8f", 0.75));

  const paper = document.createElement("canvas"); paper.width = paper.height = 128;
  const pen = paper.getContext("2d")!, soft = pen.createRadialGradient(64, 64, 8, 64, 64, 64); soft.addColorStop(0, "rgba(255,255,255,.5)"); soft.addColorStop(0.45, "rgba(255,255,255,.3)"); soft.addColorStop(1, "rgba(255,255,255,0)"); pen.fillStyle = soft; pen.fillRect(0, 0, 128, 128);
  const blob = new CanvasTexture(paper), worlds = await Promise.all(urls.map((url) => load(url, size, blob)));
  worlds.forEach(({ turn }) => scene.add(turn));

  // The empty place for the next game: a plan with nothing on it.
  const frame: number[] = [], line = (...at: number[]) => frame.push(...at), a = 8, b = 6.5;
  for (const y of [0, -1.1]) { line(-a, y, -b, a, y, -b); line(a, y, -b, a, y, b); line(a, y, b, -a, y, b); line(-a, y, b, -a, y, -b); }
  for (const x of [-a, a]) for (const z of [-b, b]) line(x, 0, z, x, -1.1, z);
  for (let x = -6; x <= 6; x += 2) line(x, 0, -b, x, 0, b);
  for (let z = -4.5; z <= 4.5; z += 1.5) line(-a, 0, z, a, 0, z);
  const plot = draw(frame, size, 2, 16), plotTurn = new Group(); plotTurn.add(plot.mesh); scene.add(plotTurn);

  let w = 1, h = 1, sharp = Math.min(2, window.devicePixelRatio), last = 0, slow = 0;
  const resize = () => { w = canvas.clientWidth; h = canvas.clientHeight; renderer.setPixelRatio(sharp); renderer.setSize(w, h, false); size.value.set(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  const put = (group: Group, look: Look, round: number, tilt: number, bob: number) => {
    const unit = (2 * Math.tan((VIEW * Math.PI) / 360) * FAR) / h;
    group.position.copy(right).multiplyScalar((look.x - 0.5) * w * unit).addScaledVector(above, (0.5 - look.y) * h * unit + bob);
    group.scale.setScalar((look.size * unit) / (round * 2)); group.rotation.y = TURN + look.turn + tilt;
  };

  return {
    resize,
    draw(looks, { time, tilt }) {
      // A slow device gets fewer pixels, not fewer pictures.
      const wait = time - last; last = time;
      if (wait > 0.024 && wait < 0.2) { if (++slow > 50 && sharp > 1) { sharp = Math.max(1, sharp - 0.5); slow = 0; resize(); } } else slow = Math.max(0, slow - 1);
      let reach = 6;
      const seen = new Vector3(); let count = 0;
      worlds.forEach((world, index) => {
        const look = looks[index];
        world.turn.visible = Boolean(look && look.y > -0.7 && look.y < 1.7 && look.x > -0.75 && look.x < 1.75);
        if (!look || !world.turn.visible) return;
        put(world.turn, look, world.round, tilt, Math.sin(time * 0.9 + index * 2) * 0.06);
        seen.add(world.turn.position); count++;
        const { own } = world;
        own.uBlocks.value = look.blocks; own.uColours.value = look.colours; own.uFocus.value = look.focus; own.uEarly.value = look.early; own.uPart.value = world.tags.indexOf(look.part); own.uTime.value = time;
        world.lines.material.uniforms.uLines.value = Math.min(1, look.lines * 1.001); world.lines.mesh.visible = world.mask.visible = look.lines > 0.001;
        world.lines.material.uniforms.uWidth.value = look.blocks > 0.98 ? 1.5 * look.lines : 1.5;
        (world.under.material as MeshBasicMaterial).opacity = look.blocks * 0.8;
        const pop = Math.max(0.0001, Math.min(1, (look.blocks - 0.8) * 5)); world.holders.forEach((holder) => { holder.scale.setScalar(pop); holder.visible = look.blocks > 0.8; });
        const inStory = look.story !== null;
        if (world.inStory && !inStory) world.since = time;
        world.inStory = inStory;
        show(world.story, inStory ? look.story! : 1);
        if (!inStory) show(world.play, ((time - world.since) / world.play.long) % 1);
      });
      // The shadows cover all worlds on the screen.
      if (count) seen.divideScalar(count);
      worlds.forEach(({ turn, round }) => { if (turn.visible) reach = Math.max(reach, turn.position.distanceTo(seen) + round * turn.scale.x * 1.15); });
      sun.target.position.copy(seen); sun.position.set(seen.x + 14, seen.y + 27, seen.z + 14.5);
      const { camera: eye } = sun.shadow;
      if (Math.abs(eye.right - reach) > 0.01) { Object.assign(eye, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 90 }); eye.updateProjectionMatrix(); }
      const place = looks[worlds.length]; plotTurn.visible = Boolean(place);
      if (place) { put(plotTurn, place, 10.3, tilt, 0); plot.material.uniforms.uLines.value = place.lines; }
      renderer.render(scene, camera);
    },
    stop() { scene.traverse((item) => { if (item instanceof Mesh) { item.geometry.dispose(); (item.material as MeshStandardMaterial).dispose(); } }); blob.dispose(); scene.environment?.dispose(); renderer.dispose(); },
  };
}

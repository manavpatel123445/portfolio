import * as THREE from "three";
import { clamp, ease } from "../v8/scroll";
import { type Light, type Moment, SCENES, TOPS } from "./scenes";

const FILES = "/assets/v12/";
/** Which lights each group of things has. The mess is only there at dusk, the plan only on the last days. */
const HAS: Record<string, Light[]> = { room: ["gold", "dusk", "day", "plan", "lamp"], base: ["gold", "dusk", "day", "plan", "lamp"], mess: ["dusk"], plan: ["plan", "lamp"] };
const SPARE: Record<string, Record<string, Light>> = { mess: { gold: "dusk", day: "dusk", plan: "dusk", lamp: "dusk" }, plan: { gold: "plan", dusk: "plan", day: "plan" } };
const groupOf = (name: string) => (HAS[name] ? name : name === "lid" ? "base" : /^(mug|ball)/.test(name) ? "mess" : "plan");
const WINDOW = new THREE.Vector3(-3.2, 2.3, 1.6);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

type Part = { name: string; parent: string | null; at: number[]; turn: number[]; scale: number[]; size: number; n: number; pos: number; nor: number; uv: number; ix: number; count: number; wide: boolean };

/** The wall and the floor end behind the window. On very wide screens they go on, with the light of their last column. */
const longer = (geometry: THREE.BufferGeometry, size: number) => {
  const pos = geometry.getAttribute("position"), uv = geometry.getAttribute("uv"), normal = geometry.getAttribute("normal"), points: number[] = [], sides: number[] = [], places: number[] = [], index: number[] = [];
  for (let quad = 0; quad < pos.count; quad += 4) {
    // Each one has four corners. Sort them: left before right, then low (or far) before high (or near).
    const of = (i: number) => ({ x: pos.getX(i), y: pos.getY(i), z: pos.getZ(i), u: uv.getX(i), v: uv.getY(i) });
    const corners = [0, 1, 2, 3].map((i) => of(quad + i)).sort((a, b) => a.x - b.x || a.y - b.y || a.z - b.z), [a, b, c, d] = corners;
    for (const x of [-12, -2.9, 5.2, 12].map((metres) => metres / size)) for (const [left, right] of [[a, c], [b, d]]) {
      const t = (Math.min(5.2 / size, Math.max(-2.9 / size, x)) - left.x) / (right.x - left.x);
      points.push(x * size, left.y * size, left.z * size); sides.push(normal.getX(quad), normal.getY(quad), normal.getZ(quad)); places.push(mix(left.u, right.u, t), mix(left.v, right.v, t));
    }
    const at = (quad / 4) * 8;
    for (let i = 0; i < 3; i++) index.push(...[0, 1, 2, 2, 1, 3].map((n) => at + i * 2 + n));
  }
  return new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(points, 3)).setAttribute("normal", new THREE.Float32BufferAttribute(sides, 3)).setAttribute("uv", new THREE.Float32BufferAttribute(places, 2)).setIndex(index);
};

const VERTEX = /* glsl */ `
  varying vec2 vUv; varying vec3 vNormal; varying vec4 vSun; varying vec3 vPlace; uniform mat4 sunView;
  void main() {
    vUv = uv; vNormal = normalize(mat3(modelMatrix) * normal);
    vec4 world = modelMatrix * vec4(position, 1.0);
    vPlace = world.xyz;
    vSun = sunView * vec4(world.xyz + vNormal * 0.006, 1.0);
    gl_Position = projectionMatrix * viewMatrix * world;
  }`;
/** The saved light, plus the sun. Only the sun is worked out live, so its window can move over the wall. */
const FRAGMENT = /* glsl */ `
  precision highp sampler2DShadow;
  uniform sampler2D colors, lightA, lightB; uniform float topA, topB, blend; uniform vec3 sun, sunFrom; uniform sampler2DShadow shade;
  varying vec2 vUv; varying vec3 vNormal; varying vec4 vSun; varying vec3 vPlace;
  float sunny(float facing) {
    // The flatter the sun, the further a point must be from its own shadow.
    // The sun comes only through the window: 1.6 wide and 1.7 high.
    vec2 hole = (vPlace + sunFrom * ((${WINDOW.x.toFixed(2)} - vPlace.x) / sunFrom.x)).yz - vec2(${WINDOW.y.toFixed(2)}, ${WINDOW.z.toFixed(2)});
    if (abs(hole.x) > 1.0 || abs(hole.y) > 0.95) return 0.0;
    vec3 p = vSun.xyz * 0.5 + 0.5;
    float sum = 0.0, apart = 0.0008 + min(0.0028 * sqrt(1.0 - facing * facing) / max(facing, 0.05), 0.0075);
    for (int i = 0; i < 16; i++) { float r = sqrt((float(i) + 0.5) / 16.0) * 0.0046, a = float(i) * 2.399963; sum += texture(shade, vec3(p.xy + r * vec2(cos(a), sin(a)), p.z - apart)); }
    return sum / 16.0;
  }
  void main() {
    vec3 a = texture2D(lightA, vUv).rgb, b = texture2D(lightB, vUv).rgb;
    vec3 light = mix(a * a * topA, b * b * topB, blend);
    float facing = dot(normalize(vNormal), sunFrom);
    if (sun.r > 0.001 && facing > 0.0) light += sun * facing * sunny(facing);
    gl_FragColor = vec4(texture2D(colors, vUv).rgb * light, 1.0);
    #include <tonemapping_fragment>
    gl_FragColor.rgb = mix(vec3(dot(gl_FragColor.rgb, vec3(0.2126, 0.7152, 0.0722))), gl_FragColor.rgb, 1.16);
    #include <colorspace_fragment>
    gl_FragColor.rgb = mix(gl_FragColor.rgb, smoothstep(0.0, 1.0, gl_FragColor.rgb), 0.3);
    gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 160.0;
  }`;
const SCREEN = /* glsl */ `
  uniform sampler2D from, to; uniform float blend, glow; varying vec2 vUv;
  void main() { gl_FragColor = vec4(mix(texture2D(from, vUv).rgb, texture2D(to, vUv).rgb, blend) * glow, 1.0); }`;

/** A picture that is drawn here: the list of fixes, and the empty page at the end. */
const paper = () => {
  const canvas = document.createElement("canvas");
  canvas.width = 1160; canvas.height = 800;
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.NoColorSpace; map.generateMipmaps = true; map.minFilter = THREE.LinearMipmapLinearFilter;
  return { pen: canvas.getContext("2d")!, map };
};

export async function makeRoom(canvas: HTMLCanvasElement, fixes: string[], pictures: Record<string, string>, tick: () => void) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = 1.12;
  const most = renderer.capabilities.getMaxAnisotropy();
  const loader = new THREE.TextureLoader();
  const load = (url: string, color = false) => loader.loadAsync(url).then((map) => {
    map.flipY = false; map.anisotropy = Math.min(8, most);
    map.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    return map;
  });
  const maps: Record<string, THREE.Texture> = {};
  const fetchLight = (light: Light, tell = true) => Promise.all(Object.keys(HAS).filter((group) => HAS[group].includes(light)).map(async (group) => {
    const name = `${light}-${group}`;
    maps[name] ??= await load(`${FILES}${name}.webp`);
  })).then(() => { if (tell) tick(); });

  // The first scene comes first. The other lights come after it.
  const [file, , ...colors] = await Promise.all([
    fetch(`${FILES}room.bin`).then((r) => { if (!r.ok) throw new Error("no room"); return new Response(r.body!.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(); }),
    fetchLight("gold", false),
    ...Object.keys(HAS).map((group) => load(`${FILES}albedo-${group}.webp`, true)),
  ]);

  const scene = new THREE.Scene(), eye = new THREE.PerspectiveCamera(26, 1, 0.1, 40);
  const sunEye = new THREE.OrthographicCamera(-2.7, 2.7, 2.3, -2.3, 0.1, 9), sunView = { value: new THREE.Matrix4() }, sunFrom = { value: new THREE.Vector3() }, sunColor = { value: new THREE.Color() };
  sunEye.layers.enable(1);
  const shade = new THREE.WebGLRenderTarget(1024, 1024, { depthTexture: new THREE.DepthTexture(1024, 1024, THREE.UnsignedIntType) });
  shade.depthTexture!.compareFunction = THREE.LessEqualCompare;
  shade.depthTexture!.minFilter = shade.depthTexture!.magFilter = THREE.LinearFilter;
  const onlyDepth = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });

  const blend = { value: 0 };
  const looks = Object.fromEntries(Object.keys(HAS).map((group, index) => [group, new THREE.ShaderMaterial({
    vertexShader: VERTEX, fragmentShader: FRAGMENT, side: THREE.DoubleSide,
    uniforms: { colors: { value: colors[index] }, lightA: { value: null }, lightB: { value: null }, topA: { value: 1 }, topB: { value: 1 }, blend, sun: sunColor, sunFrom, sunView, shade: { value: shade.depthTexture } },
  })]));

  // ---- the parts of the room
  const [headLong] = new Uint32Array(file, 0, 1), start = 4 + headLong;
  const parts = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 4, headLong))) as Part[];
  const things: Record<string, THREE.Mesh> = {};
  const plain = (color: number) => new THREE.MeshBasicMaterial({ color, toneMapped: false });
  const screens = Object.fromEntries(["screen_laptop", "screen_monitor"].map((name) => [name, new THREE.ShaderMaterial({
    vertexShader: "varying vec2 vUv; void main() { vUv = vec2(uv.x, 1.0 - uv.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: SCREEN, uniforms: { from: { value: null as THREE.Texture | null }, to: { value: null as THREE.Texture | null }, blend: { value: 0 }, glow: { value: 0 } },
  })]));
  const bulb = plain(0xffffff), hands = plain(0x0d0d10);
  for (const part of parts) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Int16Array(file, start + part.pos, part.n * 4), 4), 3, 0, true));
    geometry.setAttribute("normal", new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Int8Array(file, start + part.nor, part.n * 4), 4), 3, 0, true));
    geometry.setAttribute("uv", new THREE.BufferAttribute(new Uint16Array(file, start + part.uv, part.n * 2), 2, true));
    geometry.setIndex(new THREE.BufferAttribute(new (part.wide ? Uint32Array : Uint16Array)(file, start + part.ix, part.count), 1));
    const look = screens[part.name] ?? (part.name === "bulb" ? bulb : part.name.startsWith("hand") ? hands : looks[groupOf(part.name)]);
    const isRoom = part.name === "room", mesh = new THREE.Mesh(isRoom ? longer(geometry, part.size) : geometry, look);
    // The numbers in the file go from -1 to 1. `size` makes them metres again.
    const inside = new THREE.Group();
    if (!isRoom) mesh.scale.setScalar(part.size);
    inside.add(mesh); inside.name = part.name;
    inside.position.fromArray(part.at); inside.quaternion.fromArray(part.turn); inside.scale.fromArray(part.scale);
    mesh.frustumCulled = false;
    things[part.name] = mesh;
    scene.add(inside);
  }
  const node = (name: string) => things[name].parent!;
  for (const part of parts) if (part.parent) node(part.parent).add(node(part.name));
  const open = node("lid").quaternion.clone(), closed = open.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2 + 0.3));
  const mess = Object.keys(things).filter((name) => groupOf(name) === "mess"), notes = Object.keys(things).filter((name) => name.startsWith("note")), gear = ["monitor", "keys", "phone"];
  const rest = Object.fromEntries([...mess, ...notes, ...gear].map((name) => [name, node(name).position.y]));

  // ---- the window, and a branch outside it. Only the sun sees them.
  const outside = new THREE.Group();
  const wall = (y: number, z: number, high: number, wide: number) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, high, wide), onlyDepth); m.position.set(WINDOW.x, y, z); m.layers.set(1); outside.add(m); };
  for (const s of [-1, 1]) { wall(WINDOW.y, WINDOW.z + s * 2.3, 6, 3); wall(WINDOW.y + s * 2.35, WINDOW.z, 3, 1.6); }
  wall(WINDOW.y, WINDOW.z, 1.7, 0.05); wall(WINDOW.y + 0.1, WINDOW.z, 0.05, 1.6);
  const leaf = new THREE.Shape(); leaf.moveTo(0, 0); leaf.quadraticCurveTo(0.055, 0.07, 0, 0.21); leaf.quadraticCurveTo(-0.055, 0.07, 0, 0);
  const branches: { group: THREE.Group; speed: number; angle: number }[] = [];
  let seed = 7; const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const [y, z, angle, long] of [[1.12, -0.95, -0.95, 1.15], [0.9, -1, -1.5, 0.85], [-0.95, 0.95, 0.75, 0.8]]) {
    const group = new THREE.Group(), stick = new THREE.Mesh(new THREE.PlaneGeometry(0.012, long), onlyDepth);
    stick.position.y = long / 2; stick.layers.set(1); group.add(stick);
    for (let k = 0; k < long * 19; k++) {
      const m = new THREE.Mesh(new THREE.ShapeGeometry(leaf, 5), onlyDepth);
      m.position.y = 0.12 + (k / (long * 19)) * (long - 0.1); m.rotation.z = (k % 2 ? 1 : -1) * (0.55 + random() * 0.6); m.scale.setScalar(0.65 + random() * 0.5); m.layers.set(1);
      group.add(m);
    }
    // The branch is flat, and looks into the room.
    const holder = new THREE.Group(); holder.rotation.y = Math.PI / 2; holder.position.set(WINDOW.x - 0.25, WINDOW.y + y, WINDOW.z + z); group.rotation.z = -angle; holder.add(group); outside.add(holder);
    branches.push({ group, speed: 0.5 + random() * 0.4, angle: -angle });
  }
  scene.add(outside);

  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const pen = c.getContext("2d")!, g = pen.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,190,110,1)"); g.addColorStop(0.25, "rgba(255,150,70,.35)"); g.addColorStop(1, "rgba(255,120,40,0)"); pen.fillStyle = g; pen.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false }));
  halo.scale.setScalar(0.62); node("bulb").getWorldPosition(halo.position); halo.position.z += 0.06; scene.add(halo);

  // ---- what the two screens show
  const list = paper(), next = paper(), shown: Record<string, THREE.Texture> = { fixes: list.map, next: next.map };
  let written = -1, blink = -1;
  const font = getComputedStyle(canvas).fontFamily;
  const writeFixes = (count: number) => {
    if (count === written) return;
    written = count;
    const { pen, map } = list;
    pen.fillStyle = "#170807"; pen.fillRect(0, 0, 1160, 800);
    pen.font = `700 74px ${font}`;
    fixes.slice(0, count).forEach((time, index) => {
      const last = index === count - 1;
      pen.fillStyle = last ? "#ffb49c" : "#d9583a";
      const x = index < 6 ? 70 : 610, y = 135 + (index % 6) * 118;
      pen.fillText(time, x, y); pen.fillText("fix", x + 235, y);
    });
    map.needsUpdate = true;
  };
  const writeNext = (on: number) => {
    if (on === blink) return;
    blink = on;
    const { pen, map } = next;
    pen.fillStyle = "#f6efe4"; pen.fillRect(0, 0, 1160, 800);
    pen.fillStyle = "#c33d17"; pen.fillRect(110, 110, 14, on ? 130 : 0);
    map.needsUpdate = true;
  };
  writeFixes(0); writeNext(1);
  const picture = async (name: string) => { const map = await loader.loadAsync(pictures[name]); map.colorSpace = THREE.NoColorSpace; map.anisotropy = most; shown[name] = map; };
  await picture("camera");
  screens.screen_monitor.uniforms.from.value = screens.screen_monitor.uniforms.to.value = shown.camera;
  const later = (async () => {
    await Promise.all([fetchLight("dusk"), picture("eventify")]);
    await Promise.all([fetchLight("day"), fetchLight("plan"), fetchLight("lamp"), picture("gearloop")]);
    screens.screen_monitor.uniforms.from.value = screens.screen_monitor.uniforms.to.value = shown.gearloop;
    tick();
  })();

  const lightOf = (group: string, light: Light) => {
    const has = HAS[group].includes(light) ? light : SPARE[group][light];
    const name = `${has}-${group}`;
    return maps[name] ? name : `gold-${group}`;
  };
  const point = new THREE.Vector3(), aim = new THREE.Vector3(), from = new THREE.Vector3();
  let width = 0, height = 0;

  /** The camera of one moment on this screen: where it looks, from where, how far, and how much the picture is pushed aside. */
  const view = (moment: Moment, room: number) => {
    const tall = height >= width, { at, fit, from: [side, high], free } = tall ? moment.tall : moment.wide;
    // On a tall screen the room is between the menu and the text. `room` is where the text starts.
    const [x, y, w, h] = tall ? [0.5, (64 + room) / 2 / height, 0.94, Math.max(room - 64, 90) / height] : free;
    const far = Math.max(fit[0] / (w * width), fit[1] / (h * height)) * height / (2 * Math.tan((eye.fov * Math.PI) / 360));
    return [...at, side, high, Math.log(far), x, y];
  };

  return {
    later,
    size(w: number, h: number) {
      width = w; height = h;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, w * h > 1_600_000 ? 1.5 : 2));
      renderer.setSize(w, h, false);
      eye.aspect = w / h;
    },
    /** `t` goes from a (0) to b (1). `mouse` moves the camera a little. */
    draw(a: Moment, b: Moment, t: number, now: number, mouse: [number, number], rooms: [number, number]) {
      const k = ease(t), of = (get: (moment: Moment) => number) => mix(get(a), get(b), k);
      const minutes = new Date(), real = minutes.getHours() * 60 + minutes.getMinutes() + minutes.getSeconds() / 60;
      const timeOf = (moment: Moment) => (moment.clock === "now" ? 3120 + ((real - 3120) % 720 + 720) % 720 + 720 : moment.clock);
      const time = mix(timeOf(a), timeOf(b), a.clock === "now" ? 1 : t);
      node("hand_h").rotation.z = (-time / 720) * Math.PI * 2;
      node("hand_m").rotation.z = (-time / 60) * Math.PI * 2;

      // Camera
      const va = view(a, rooms[0]), vb = view(b, rooms[1]), v = va.map((n, i) => mix(n, vb[i], k));
      aim.set(v[0], v[1], v[2]);
      const side = ((v[3] + mouse[0] * 2.2) * Math.PI) / 180, high = ((v[4] - mouse[1] * 1.2) * Math.PI) / 180, far = Math.exp(v[5]);
      eye.position.set(Math.sin(side) * Math.cos(high), Math.sin(high), Math.cos(side) * Math.cos(high)).multiplyScalar(far).add(aim);
      eye.lookAt(aim);
      eye.setViewOffset(width, height, (0.5 - v[6]) * width, (0.5 - v[7]) * height, width, height);

      // Light. When the light changes, the sun is weakest in the middle.
      blend.value = a.light === b.light ? 0 : k;
      for (const [group, { uniforms }] of Object.entries(looks)) {
        const la = lightOf(group, a.light), lb = lightOf(group, b.light);
        uniforms.lightA.value = maps[la] ?? null; uniforms.lightB.value = maps[lb] ?? null; uniforms.topA.value = TOPS[la]; uniforms.topB.value = TOPS[lb];
      }
      const strong = of((m) => m.sun[2]), jump = a.light !== b.light && a.sun[2] > 0 && b.sun[2] > 0 ? 1 - Math.sin(Math.PI * k) * 0.9 : 1;
      sunColor.value.setRGB(of((m) => m.color[0]), of((m) => m.color[1]), of((m) => m.color[2])).multiplyScalar((strong * jump) / Math.PI);
      point.set(of((m) => m.sun[0]), of((m) => m.sun[1]), -1.1);
      from.copy(WINDOW).sub(point).normalize(); sunFrom.value.copy(from);

      // Things that come and go, one after the other
      const come = (names: string[], amount: number, drop: number) => names.forEach((name, index) => {
        const p = ease(amount * (1 + (names.length - 1) * 0.12) * 1.4 - index * 0.12 * 1.4), group = node(name);
        group.visible = p > 0.001;
        group.scale.setScalar(Math.max(p, 0.001)); group.position.y = rest[name] + (1 - p) * drop;
      });
      const messy = of((m) => m.mess);
      come(mess, clamp(b.mess < a.mess ? 1 - t * 2.2 : messy), 0.12);
      const planned = of((m) => m.plan);
      come(notes, planned, 0.1); come(gear, planned, -0.06);
      node("lid").quaternion.slerpQuaternions(closed, open, of((m) => m.lid));

      // Screens
      const { uniforms: laptop } = screens.screen_laptop, awake = clamp(of((m) => m.lid) * 3 - 0.6);
      writeFixes(b.screen === "fixes" && a.screen === "fixes" ? 1 + fixes.filter((clock, index) => index && 720 + (+clock.slice(0, 2)) * 60 + +clock.slice(3) <= time + 0.5).length : a.screen === "fixes" ? fixes.length : 1);
      writeNext(Math.floor(now / 0.55) % 2);
      laptop.from.value = shown[a.screen] ?? shown.camera; laptop.to.value = shown[b.screen] ?? shown.camera;
      laptop.blend.value = clamp((t - 0.35) / 0.3); laptop.glow.value = of((m) => m.glow[0]) * awake * (a.screen === b.screen ? 1 : Math.abs(laptop.blend.value * 2 - 1)); // dark for a moment between two pictures
      screens.screen_monitor.uniforms.glow.value = of((m) => m.glow[1]) * clamp(planned * 2 - 1);
      const lit = ease((of((m) => m.lamp) - 0.55) / 0.25);
      bulb.color.setRGB(mix(0.42, 1, lit), mix(0.36, 0.9, lit), mix(0.3, 0.68, lit)); halo.material.opacity = lit * 0.8;

      // The sun's own view of the room, then ours
      if (strong > 0.01) {
        branches.forEach(({ group, speed, angle }, index) => { group.rotation.z = angle + Math.sin(now * speed + index * 2) * 0.045 + Math.sin(now * speed * 2.3 + index) * 0.015; });
        sunEye.position.copy(point.set(0.45, 1.3, -0.7)).addScaledVector(from, 5.6); sunEye.lookAt(point); sunEye.updateMatrixWorld();
        sunView.value.multiplyMatrices(sunEye.projectionMatrix, sunEye.matrixWorldInverse);
        scene.overrideMaterial = onlyDepth; halo.visible = false;
        renderer.setRenderTarget(shade); renderer.clear(); renderer.render(scene, sunEye); renderer.setRenderTarget(null);
        scene.overrideMaterial = null;
      }
      halo.visible = lit > 0.01;
      renderer.render(scene, eye);
      return time;
    },
    /** Sends every picture to the graphics chip before it is needed, so the scroll does not stop. */
    warm() { [...Object.values(maps), ...Object.values(shown)].forEach((map) => renderer.initTexture(map)); },
    close() {
      scene.traverse((item) => { if (item instanceof THREE.Mesh) { item.geometry.dispose(); (item.material as THREE.Material).dispose(); } });
      [...Object.values(maps), ...Object.values(shown), ...colors].forEach((map) => map.dispose());
      shade.dispose(); renderer.dispose();
    },
  };
}
export type Room = Awaited<ReturnType<typeof makeRoom>>;
export const NAMES = Object.keys(SCENES);

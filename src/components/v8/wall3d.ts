import { Color, LinearFilter, LinearMipmapLinearFilter, Mesh, NoColorSpace, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, TextureLoader, WebGLRenderer } from "three";
import { pose } from "./pose";

/* The round wall in real 3D: every screen is bent like the wall itself. One unit is one pixel, so it has the same place as the CSS wall in v8.css. */
const SHAPE = 1.45;

export type Card = { /** How many places from the front. */ spot: number; seen: number };

export function createWall(canvas: HTMLCanvasElement, wall: HTMLElement, size: HTMLElement, pictures: string[], step: number, changed: () => void) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  const scene = new Scene(), camera = new PerspectiveCamera(), loader = new TextureLoader();
  const shape = new PlaneGeometry(1, 1, 40, 1);
  const back = new Color(), shared = { w: { value: 500 }, r: { value: 900 }, bend: { value: 1 }, speed: { value: 0 }, back: { value: back } };
  let loaded = 0;
  const cards = pictures.map((url) => {
    const texture = loader.load(url, () => { loaded++; changed(); });
    texture.colorSpace = NoColorSpace; texture.minFilter = LinearMipmapLinearFilter; texture.magFilter = LinearFilter; texture.anisotropy = 8;
    const material = new ShaderMaterial({
      uniforms: { ...shared, picture: { value: texture }, turn: { value: 0 }, seen: { value: 1 }, rise: { value: 0 }, away: { value: 0 } },
      transparent: true, depthWrite: false,
      vertexShader: `
        varying vec2 at; varying float side; uniform float w, r, bend, speed, turn, rise, away;
        void main() {
          at = uv;
          float x = position.x * w, y = position.y * w / ${SHAPE};
          // Along the wall. When the screen comes to you, it gets flat.
          float a = turn + x / r * bend, flat_ = 1.0 - bend;
          vec3 p = vec3(r * sin(a) + x * flat_ * cos(turn), y, r - r * cos(a) + x * flat_ * sin(turn));
          p.x += sign(turn) * away * w * (0.35 + abs(turn));
          p.z += away * w * abs(turn) * 0.9;
          // A quick turn makes a wave.
          p.y += sin(a * 2.6) * speed * w * 0.07 - rise * w * 0.95;
          p.z -= rise * w * 0.6;
          side = abs(a);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: `
        varying vec2 at; varying float side; uniform sampler2D picture; uniform float seen, w, bend; uniform vec3 back;
        void main() {
          vec2 size = vec2(w, w / ${SHAPE}), p = abs((at - 0.5) * size) - size * 0.5 + w * 0.028;
          float edge = length(max(p, 0.0)) + min(max(p.x, p.y), 0.0) - w * 0.028, soft = max(fwidth(edge), 0.6);
          // The front screen is the main thing. The others go back into the dark.
          float dark = smoothstep(0.24, 1.0, side) * 0.8;
          gl_FragColor = vec4(mix(texture2D(picture, at).rgb, back, dark), seen * (1.0 - smoothstep(-soft, 0.0, edge)));
        }`,
    });
    const mesh = new Mesh(shape, material); mesh.frustumCulled = false; scene.add(mesh);
    return { mesh, material, texture };
  });

  const resize = () => {
    const hero = canvas.closest<HTMLElement>(".v8-hero")!, area = canvas.offsetParent as HTMLElement;
    const width = document.documentElement.clientWidth, height = hero.offsetHeight, w = size.offsetWidth, far = w * 2.3;
    if (!w || !height) return;
    canvas.style.top = `${-area.offsetTop}px`; canvas.style.width = `${width}px`; canvas.style.height = `${height}px`;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); renderer.setSize(width, height, false);
    shared.w.value = w; shared.r.value = w * 1.82;
    back.set(getComputedStyle(canvas).getPropertyValue("--main").trim() || "#0e3b30").convertLinearToSRGB();
    camera.fov = (Math.atan(height / 2 / far) * 360) / Math.PI; camera.aspect = width / height; camera.near = far * 0.05; camera.far = far * 4; camera.position.set(0, 0, far);
    // The middle of the wall on the screen.
    camera.setViewOffset(width, height, 0, height / 2 - (area.offsetTop + wall.offsetTop + wall.offsetHeight / 2), width, height);
  };

  return {
    resize,
    ready: () => loaded > 0,
    draw(list: Card[], speed: number, rise: number[]) {
      shared.bend.value = 1 - pose.open; shared.speed.value = Math.max(-1, Math.min(1, speed));
      scene.position.y = -pose.y; scene.scale.setScalar(pose.size);
      cards.forEach(({ mesh, material }, index) => {
        const { spot, seen } = list[index], front = Math.abs(spot) < 0.5;
        // The front screen goes to the middle, also when you scroll while the wall turns. The others fly past you.
        material.uniforms.turn.value = (spot * step * Math.PI * (front ? 1 - Math.min(1, pose.open * 2.5) : 1)) / 180;
        material.uniforms.away.value = front ? 0 : pose.open; material.uniforms.rise.value = rise[index];
        material.uniforms.seen.value = seen * pose.seen * (front ? 1 : 1 - pose.open) * (1 - Math.min(1, rise[index] * 1.4));
        mesh.visible = material.uniforms.seen.value > 0.002;
      });
      renderer.render(scene, camera);
    },
    stop() { shape.dispose(); cards.forEach(({ material, texture }) => { material.dispose(); texture.dispose(); }); renderer.dispose(); },
  };
}

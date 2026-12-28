import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Euler, Quaternion } from "three";
import type { ChibiSceneApi, Vec3 } from "@chibi3d/runtime";
import { getStage, subscribeStage, type StageSection } from "@/lib/stage";
import type { KeyboardScene } from "./scene";

export type KeyboardSection = StageSection;
// Keys a project does not use sink and go dark so the used ones read clearly.
const UNUSED_KEY = "#23212e";
// Half the height of the camera's view in world units, measured on screen.
const HALF_VIEW = 5.07;

type Vector = { x: number; y: number; z: number };
const vector = (v: Vec3): Vector => ({ x: v[0], y: v[1], z: v[2] });
const array = (v: Vector): Vec3 => [v.x, v.y, v.z];

// Animate the original Euler components before converting camera coordinates.
// Equivalent end rotations do not produce equivalent GSAP transition paths.
function sectionRotation(rotation: Vector, mobile: boolean): Vec3 {
  const skills = new Quaternion().setFromEuler(new Euler(0.119863065, 0.007200782, 0.119863065));
  const reference = new Quaternion().setFromEuler(new Euler(0, mobile ? -Math.PI / 6 : -Math.PI / 12, 0));
  const legacy = new Quaternion().setFromEuler(new Euler(rotation.x, rotation.y, rotation.z));
  const euler = new Euler().setFromQuaternion(skills.multiply(reference).multiply(legacy));
  return [euler.x, euler.y, euler.z];
}

/** GSAP animates host values; Chibi applies them through its public API. */
export function createKeyboardMotion(
  api: ChibiSceneApi,
  scene: KeyboardScene,
  onSection: (section: KeyboardSection) => void,
  onActivity?: () => void,
) {
  gsap.registerPlugin(ScrollTrigger);
  const setTransform: ChibiSceneApi["setNodeTransform"] = (id, patch) => {
    onActivity?.();
    return api.setNodeTransform(id, patch);
  };
  let section: KeyboardSection = "hero";
  let disposed = false;
  let revealed = false;
  const position = vector([0, 0, 0]);
  const scale = vector([0.001, 0.001, 0.001]);
  const rotation = vector([0, 0, 0]);
  const tilt = { x: 0, y: 0 };
  const revealScale = { value: 0.001 };
  const keyOffsets = scene.keys.map(() => ({ y: 0 }));
  const keyRevealOffsets = scene.keys.map(() => ({ y: 0 }));
  const applyKey = (index: number) => {
    setTransform(scene.keys[index].motionId, { position: [0, keyOffsets[index].y + keyRevealOffsets[index].y, 0] });
  };
  const sectionTweens: gsap.core.Tween[] = [];
  const loops: gsap.core.Tween[] = [];
  const revealTweens: gsap.core.Tween[] = [];
  const pending: gsap.core.Tween[] = [];
  const keyTweens: gsap.core.Tween[] = [];
  let counterWanted = false;
  let counterEnabled = false;
  const showCounter = (visible: boolean) => {
    counterWanted = visible;
    api.setNodeVisible(scene.counterId, visible && counterEnabled);
    onActivity?.();
  };
  const inSkills = () => {
    const bounds = document.getElementById("skills")?.getBoundingClientRect();
    return Boolean(bounds && bounds.top <= window.innerHeight * 0.5 && bounds.bottom > window.innerHeight * 0.2);
  };
  const applyPose = () => {
    setTransform(scene.boardId, {
      position: array(position),
      scale: array(scale),
      rotation: sectionRotation({ x: rotation.x + tilt.x, y: rotation.y + tilt.y, z: rotation.z }, window.innerWidth < 768),
    });
  };
  const pose = () => {
    const mobile = window.innerWidth < 768;
    const fit = Math.min(1, window.innerWidth / window.innerHeight * 1.05);
    const [centerX, centerY, centerZ] = scene.document.camera.target;
    const aspect = window.innerWidth / window.innerHeight;
    // Below 1024px projects are stacked, so the keyboard stays in the middle.
    const split = window.innerWidth >= 1024 && (section === "projects" || section === "contact");
    const half = Math.min(1, aspect / 1.5);
    const side = section === "contact" || getStage().side === "right" ? 1 : -1;
    const size = split ? 0.68 * half
      : fit * (section === "hero" ? (mobile ? 1.12 : 0.98) : section === "skills" ? (mobile ? 0.88 : 1.05) : 0.98);
    const right = split ? side * HALF_VIEW * aspect * 0.5 : 0;
    const up = section === "hero" ? (mobile ? -0.35 : -0.55)
      : section === "projects" ? 0.55
      : section === "contact" ? (split ? -0.4 : -2.3) : mobile ? 0 : -0.55;
    return {
      // The placement origin is the keyboard's geometry center, independent of its labels.
      position: {
        x: centerX + right / Math.sqrt(2) + up / Math.sqrt(6),
        y: centerY + up * Math.sqrt(2 / 3),
        z: centerZ + right / Math.sqrt(2) - up / Math.sqrt(6),
      },
      rotation: { x: 0, y: section === "skills" ? (mobile ? Math.PI / 6 : Math.PI / 12) : section === "projects" ? side * -0.16 : 0, z: 0 },
      scale: { x: size, y: size, z: size },
    };
  };
  const kill = (tweens: gsap.core.Tween[]) => {
    tweens.splice(0).forEach((tween) => tween.kill());
  };
  const applyKeys = () => {
    const { raised, active } = getStage();
    kill(keyTweens);
    scene.keys.forEach((key, index) => {
      const used = !raised || raised.includes(key.skill.name);
      const lit = active === key.skill.name;
      const color = scene.document.materials[key.materialId].color;
      const delay = active ? 0 : (index % scene.columns) * 0.045;
      keyTweens.push(gsap.to(keyOffsets[index], {
        y: lit ? 1.05 : raised ? (used ? 0.4 : -0.14) : 0,
        duration: lit ? 0.35 : 0.8, delay, ease: "back.out(2)",
        onUpdate: () => { applyKey(index); },
      }));
      keyTweens.push(gsap.delayedCall(delay, () => {
        api.setMaterial(key.materialId, { color: used ? color : UNUSED_KEY, emissive: color, emissiveIntensity: lit ? 0.9 : 0 });
        onActivity?.();
      }));
    });
  };
  const applySection = (next: KeyboardSection, immediate = false) => {
    if (disposed) return;
    section = next;
    onSection(next);
    kill(sectionTweens);
    kill(loops);
    kill(pending);
    const target = pose();
    for (const [value, destination] of [[position, target.position], [rotation, target.rotation], [scale, target.scale]] as const) {
      sectionTweens.push(gsap.to(value, { ...destination, duration: immediate ? 0 : 1, ease: "power1.out", overwrite: true, onUpdate: applyPose }));
    }
    api.setNodeVisible(scene.labelsId, next === "skills");
    showCounter(next === "skills" && inSkills());
    applyKeys();
    if (next === "hero") {
      loops.push(gsap.fromTo(rotation, { y: -0.16 }, {
        y: 0.16, duration: 6, delay: 1, repeat: -1, yoyo: true, ease: "sine.inOut", onUpdate: applyPose, immediateRender: false,
      }));
    }
    if (next === "contact") pending.push(gsap.delayedCall(0.8, () => {
      if (disposed || section !== next) return;
      kill(keyTweens);
      // The normalized mesh is already upright; retain only the teardown yaw.
      sectionTweens[1]?.kill();
      loops.push(gsap.fromTo(rotation, { x: 0, y: 0, z: 0 }, {
        y: -Math.PI / 2, duration: 5, repeat: -1, yoyo: true,
        yoyoEase: true, ease: "power1.out", onUpdate: applyPose,
      }));
      const keys = scene.keys.map((_, index) => index).sort(() => Math.random() - 0.5);
      keys.forEach((keyIndex, index) => {
        // One cap is 296.7413 units in the original model.
        keyTweens.push(gsap.to(keyOffsets[keyIndex], {
          y: (200 + Math.random() * 200) / 296.741333,
          duration: 2 + Math.random() * 2, delay: index * 0.6,
          repeat: -1, yoyo: true, yoyoEase: "none", ease: "elastic.out(1,0.3)",
          onUpdate: () => { applyKey(keyIndex); },
        }));
      });
      onVisibility();
    }));
    onVisibility();
  };
  const onVisibility = () => {
    const hidden = document.hidden;
    api.setPaused(hidden);
    [...loops, ...sectionTweens, ...revealTweens, ...pending, ...keyTweens].forEach((t) => t.paused(hidden));
  };
  const syncSection = () => getStage().section;
  let side = getStage().side;
  const unsubscribeStage = subscribeStage(() => {
    if (!revealed) return;
    const next = getStage();
    if (next.section !== section || next.side !== side) {
      side = next.side;
      applySection(next.section);
    } else if (next.section !== "contact") {
      applyKeys();
      onVisibility();
    }
  });
  // The keyboard leans a little toward the mouse.
  const lean = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || !revealed) return;
    gsap.to(tilt, {
      x: (event.clientY / window.innerHeight - 0.5) * 0.16,
      y: (event.clientX / window.innerWidth - 0.5) * 0.3,
      duration: 1.1, ease: "power2.out", overwrite: true, onUpdate: applyPose,
    });
  };
  window.addEventListener("pointermove", lean, { passive: true });
  const triggers: ScrollTrigger[] = [];
  if (document.getElementById("skills")) triggers.push(ScrollTrigger.create({
    trigger: "#skills", start: "top 50%", end: "bottom 20%",
    onToggle: ({ isActive }) => { if (revealed) showCounter(isActive && section === "skills"); },
  }));
  const resize = () => { if (revealed) applySection(syncSection(), true); };
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", onVisibility);
  api.setNodeVisible(scene.boardId, false);
  return {
    // hide until socket connected + counts received
    setCounterEnabled(enabled: boolean) {
      if (disposed || enabled === counterEnabled) return;
      counterEnabled = enabled;
      showCounter(counterWanted);
    },
    reveal() {
      if (revealed || disposed) return;
      revealed = true;
      api.setNodeVisible(scene.boardId, true);
      applySection(syncSection(), true);
      revealScale.value = 0.001;
      setTransform(scene.revealId, { scale: [0.001, 0.001, 0.001] });
      revealTweens.push(gsap.to(revealScale, { value: 1, duration: 1.5, ease: "elastic.out(1,0.6)",
        onUpdate: () => { setTransform(scene.revealId, { scale: [revealScale.value, revealScale.value, revealScale.value] }); },
      }));
      if (section !== "contact") scene.keys.forEach((key, index) => {
        const offset = keyRevealOffsets[index];
        // Original reveal: 900ms wait, 70ms per key, then a 100ms hold before dropping.
        offset.y = (200 - 50) / 296.741333;
        api.setNodeVisible(key.motionId, false);
        applyKey(index);
        revealTweens.push(gsap.delayedCall(0.9 + index * 0.07, () => {
          api.setNodeVisible(key.motionId, true);
        }));
        revealTweens.push(gsap.to(offset, { y: 0, delay: 1 + index * 0.07,
          duration: 0.5, ease: "bounce.out", onUpdate: () => { applyKey(index); } }));
      });
      onVisibility();
    },
    dispose() {
      disposed = true;
      kill(loops); kill(sectionTweens); kill(revealTweens); kill(pending); kill(keyTweens);
      triggers.forEach((t) => t.kill());
      unsubscribeStage();
      window.removeEventListener("pointermove", lean);
      gsap.killTweensOf(tilt);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      [scene.boardId, scene.spinId, scene.revealId, ...scene.keys.map((key) => key.motionId), ...scene.frameIds, scene.labelsId].forEach((id) => api.clearNodeOverrides(id));
      api.clearNodeOverrides(scene.counterId);
      api.setNodeVisible(scene.catId, false);
    },
  };
}

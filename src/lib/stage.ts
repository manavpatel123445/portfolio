"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { LAYERS, SKILLS, type Layer } from "@/data/constants";

export type StageSection = "hero" | "projects" | "skills" | "contact";

/** What the 3D keyboard and the backlight are showing right now. */
export type Stage = {
  section: StageSection;
  /** Keys that stand up. The others sink and go dark. null = normal keyboard. */
  raised: readonly string[] | null;
  /** The one key that is lit while a request passes through it. */
  active: string | null;
  side: "left" | "right" | "center";
  color: string;
};

export const BASE_STAGE: Stage = { section: "hero", raised: null, active: null, side: "center", color: "#3d22b8" };

let stage = BASE_STAGE;
const listeners = new Set<() => void>();

export const getStage = () => stage;
export const subscribeStage = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};
export function setStage(patch: Partial<Stage>) {
  stage = { ...stage, ...patch };
  listeners.forEach((listener) => listener());
}
export const useStageState = () => useSyncExternalStore(subscribeStage, getStage, () => BASE_STAGE);

export const layerKeys = (Object.keys(LAYERS) as Layer[]).reduce((all, layer) => {
  all[layer] = Object.values(SKILLS).filter((skill) => skill.layer === layer).map((skill) => skill.name);
  return all;
}, {} as Record<Layer, string[]>);

/**
 * Hands the stage to an element while it crosses the middle of the screen.
 * `scene` must keep the same identity between renders.
 */
export function useStage<T extends HTMLElement>(scene: Partial<Stage>) {
  const ref = useRef<T>(null);
  const [live, setLive] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      setLive(entry.isIntersecting);
      if (entry.isIntersecting) setStage({ ...BASE_STAGE, ...scene });
    }, { rootMargin: "-50% 0px -50% 0px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, [scene]);
  return { ref, live };
}

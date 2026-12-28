"use client";
import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";

/** Which arrangement the 3D objects take. */
export type Mode = "gather" | "contact" | "screens" | "server" | "database" | "project";
export type Scene = {
  mode: Mode;
  project: string | null;
  /** Page colour. Light enough for dark text. */
  tint: string;
  /** True while a solid section covers the 3D, so it can stop drawing. */
  covered: boolean;
};

export const HERO: Scene = { mode: "gather", project: null, tint: "#a9c1ff", covered: false };

let scene = HERO;
const listeners = new Set<() => void>();
export const getScene = () => scene;
export function setScene(next: Partial<Scene>) {
  scene = { ...scene, ...next };
  listeners.forEach((listener) => listener());
}
export const useScene = () => useSyncExternalStore(
  (listener) => { listeners.add(listener); return () => { listeners.delete(listener); }; },
  getScene, () => HERO,
);

/** Applies `next` while the element crosses the middle of the screen. Keep `next` stable between renders. */
export function useZone<T extends HTMLElement>(next: Partial<Scene>) {
  const ref = useRef<T>(null);
  const [live, setLive] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      setLive(entry.isIntersecting);
      if (entry.isIntersecting) setScene({ project: null, ...next });
    }, { rootMargin: "-50% 0px -50% 0px" });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [next]);
  return { ref, live };
}

/** Pauses the 3D while the element covers the whole screen, from the top edge to the bottom edge. */
export function useCover(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const edges = [false, false];
    const observers = ["0px 0px -100% 0px", "-100% 0px 0px 0px"].map((rootMargin, edge) => {
      const observer = new IntersectionObserver(([entry]) => {
        edges[edge] = entry.isIntersecting;
        setScene({ covered: edges[0] && edges[1] });
      }, { rootMargin });
      observer.observe(element);
      return observer;
    });
    return () => {
      observers.forEach((observer) => observer.disconnect());
      setScene({ covered: false });
    };
  }, [ref]);
}

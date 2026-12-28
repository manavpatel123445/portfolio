"use client";
import { useEffect, type RefObject } from "react";

/** Where the van is. 0 is the first section, 1 the second, and so on. `night` goes from 0 to 1. */
export const ride = { position: 0, night: 0 };

type Rgb = [number, number, number];
const rgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
const mix = (a: Rgb, b: Rgb, t: number) => a.map((value, i) => Math.round(value + (b[i] - value) * t)) as Rgb;

/** Ground colours from morning to evening, spread over however many projects there are. */
const DAY = ["#6fd6a0", "#8bdc86", "#62d0bf", "#86c5f2", "#ffbd94", "#ff9d86", "#ee7fa4"].map(rgb);
const EVENING = ["#6b50c6", "#2c2c80", "#161c50"].map(rgb);
const EVENING_NIGHT = [0.6, 0.9, 1];

function look(index: number, count: number): { ground: Rgb; night: number } {
  const late = index - (count - EVENING.length);
  if (late >= 0) return { ground: EVENING[late], night: EVENING_NIGHT[late] };
  const place = (index / Math.max(1, count - EVENING.length - 1)) * (DAY.length - 1);
  const from = Math.floor(place);
  return { ground: mix(DAY[from], DAY[Math.min(from + 1, DAY.length - 1)], place - from), night: 0 };
}

/**
 * Turns scrolling into driving. Each `data-stop` section is one stop: the van drives there while
 * the section comes up the screen, then waits until the next one appears.
 */
export function useRide(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const stops = Array.from(element.querySelectorAll<HTMLElement>("[data-stop]"));
    let frame = 0;
    const update = () => {
      frame = 0;
      const height = window.innerHeight;
      let position = 0;
      for (const stop of stops.slice(1)) {
        position += Math.min(1, Math.max(0, (height - stop.getBoundingClientRect().top) / height));
      }
      const index = Math.min(Math.floor(position), stops.length - 1);
      const a = look(index, stops.length), b = look(Math.min(index + 1, stops.length - 1), stops.length);
      const t = position - index;
      ride.position = position;
      ride.night = a.night + (b.night - a.night) * t;
      element.style.setProperty("--ground", `rgb(${mix(a.ground, b.ground, t).join(" ")})`);
    };
    const queue = () => { frame ||= requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [root]);
}

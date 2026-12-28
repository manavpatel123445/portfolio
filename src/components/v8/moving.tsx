"use client";
import { useEffect, useRef } from "react";

/** Calls `draw` with 0 when the element comes in at the bottom of the screen, and 1 when it has left at the top. */
function useTravel(draw: (element: HTMLElement, travel: number) => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const run = () => {
      frame = 0;
      const { top, height } = element.getBoundingClientRect();
      const travel = (window.innerHeight - top) / (window.innerHeight + height);
      if (travel > -0.2 && travel < 1.2) draw(element, Math.min(1, Math.max(0, travel)));
    };
    const ask = () => { if (!frame) frame = requestAnimationFrame(run); };
    ask();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", ask); window.removeEventListener("resize", ask); };
  }, [draw]);
  return ref;
}

const slide = (element: HTMLElement, travel: number) => {
  const row = element.firstElementChild as HTMLElement;
  row.style.transform = `translate3d(${-travel * Math.max(0, row.scrollWidth - element.clientWidth)}px, 0, 0)`;
};
/** A row of big words that moves sideways as you scroll. The same words are in the Skills section. */
export function Row({ words }: { words: string[] }) {
  const ref = useTravel(slide);
  return <div ref={ref} className="v8-row" aria-hidden="true"><p>{words.map((word) => <span key={word}>{word}</span>)}</p></div>;
}

const light = (element: HTMLElement, travel: number) => {
  const words = element.querySelectorAll<HTMLElement>("span");
  const lit = ((travel - 0.24) / 0.36) * words.length;
  words.forEach((word, index) => { word.style.opacity = `${Math.min(1, Math.max(0.22, lit - index))}`; });
};
/** Words that light up one after the other as you scroll. */
export function Reading({ text }: { text: string }) {
  const ref = useTravel(light);
  return <div ref={ref} className="v8-reading"><p>{text.split(" ").map((word, index) => <span key={index}>{word} </span>)}</p></div>;
}

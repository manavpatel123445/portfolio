"use client";
import { Fragment, useEffect } from "react";
import "./reveal.css";

/** How much of the screen you scroll until an item is all there, and how much later its neighbour starts. */
const LONG = 0.24, NEXT = 0.045;
const clamp = (n: number) => Math.min(1, Math.max(0, n));

type Item = { element: HTMLElement; from: number; to: number; now: number };

/**
 * Text that shares the screen with the 3D: [data-band="top"] is only there near the top, [data-band="bottom"] near the bottom.
 * So it never runs over the 3D while you scroll. Its [data-item]s come one after the other.
 */
const band = (element: HTMLElement, view: number) => {
  const { top, bottom } = element.getBoundingClientRect(), high = element.dataset.band === "top";
  const place = high ? 1 - (top - 90) / (view * 0.1) : 1 - (view - bottom - 80) / (view * 0.1);
  const items = element.querySelectorAll<HTMLElement>("[data-item]");
  (items.length ? [...items] : [element]).forEach((item, index, { length }) => {
    const p = clamp(place * (1 + (length - 1) * 0.12) - (high ? index : length - 1 - index) * 0.12);
    item.style.opacity = p.toFixed(3);
    item.style.translate = `0 ${((1 - p) * (high ? 40 : -24)).toFixed(1)}px`;
  });
};

/**
 * Put this once on a page. The items inside every [data-reveal] then come in one after the other, tied to the scroll.
 * An item is a [data-item], or each child when there is none. The look is in reveal.css and uses --p, from 0 to 1.
 * Without JavaScript, and for people who ask for less motion, everything is simply there.
 */
export default function Reveal() {
  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let items: Item[] = [], bands: HTMLElement[] = [], frame = 0;

    const place = (element: HTMLElement) => {
      let top = 0;
      for (let item: HTMLElement | null = element; item; item = item.offsetParent as HTMLElement | null) top += item.offsetTop;
      return top;
    };
    const clean = () => {
      items.forEach(({ element }) => { element.removeAttribute("data-r"); element.style.removeProperty("--p"); });
      bands.forEach((element) => [element, ...element.querySelectorAll<HTMLElement>("[data-item]")].forEach((item) => { item.style.removeProperty("opacity"); item.style.removeProperty("translate"); }));
    };
    const measure = () => {
      if (calm.matches) { clean(); items = []; bands = []; return; }
      bands = [...document.querySelectorAll<HTMLElement>("[data-band]")];
      const view = window.innerHeight, end = document.documentElement.scrollHeight - view;
      const known = new Map(items.map((item) => [item.element, item.now]));
      items = [];
      document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((group) => {
        const marked = [...group.querySelectorAll<HTMLElement>("[data-item]")].filter((item) => item.parentElement!.closest("[data-reveal]") === group);
        let row = -99, order = 0;
        for (const element of marked.length ? marked : ([...group.children] as HTMLElement[])) {
          const top = place(element);
          order = Math.abs(top - row) < 12 ? order + 1 : 0;
          row = top;
          // What you see before you scroll is there from the start. What is at the very end must be there at the end.
          const first = top < view * 0.98;
          const to = Math.min(top - view * (0.96 - LONG - Math.min(order, 9) * NEXT), end - 2);
          element.dataset.r = group.dataset.reveal || "rise";
          items.push({ element, from: first ? -2 : to - view * LONG, to: first ? -1 : to, now: known.get(element) ?? -1 });
        }
      });
      ask();
    };
    const draw = () => {
      frame = 0;
      let again = false;
      const scroll = window.scrollY, view = window.innerHeight;
      bands.forEach((element) => band(element, view));
      for (const item of items) {
        const goal = clamp((scroll - item.from) / (item.to - item.from));
        if (goal === item.now) continue;
        const next = item.now < 0 || Math.abs(goal - item.now) < 0.004 ? goal : item.now + (goal - item.now) * 0.2;
        item.now = next;
        if (next !== goal) again = true;
        item.element.style.setProperty("--p", (1 - (1 - next) ** 3).toFixed(4));
      }
      if (again) ask();
    };
    const ask = () => { if (!frame) frame = requestAnimationFrame(draw); };

    const watch = new ResizeObserver(measure);
    watch.observe(document.body);
    window.addEventListener("scroll", ask, { passive: true });
    calm.addEventListener("change", measure);
    return () => { cancelAnimationFrame(frame); watch.disconnect(); window.removeEventListener("scroll", ask); calm.removeEventListener("change", measure); clean(); };
  }, []);
  return null;
}

/** A heading that comes up word by word. Use it inside a [data-reveal="words"]. */
export const Words = ({ text }: { text: string }) => text.split(" ").map((word, index) => (
  <Fragment key={index}><span className="reveal-mask"><span data-item>{word}</span></span>{" "}</Fragment>
));

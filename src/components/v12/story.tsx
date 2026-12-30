"use client";
import { useEffect, useRef } from "react";
import { clamp, ease, PLAIN } from "../v8/scroll";
import type { Room } from "./room";
import { SCENES } from "./scenes";

const NAMES = Object.keys(SCENES);
/** The colour behind the text on a phone, for each light. */
const VEIL: Record<string, number[]> = { gold: [38, 21, 13], dusk: [14, 22, 40], day: [214, 199, 180], plan: [214, 199, 180], lamp: [30, 18, 12] };
const two = (n: number) => String(Math.floor(n)).padStart(2, "0");

/** Moves the room with the scroll. Without 3D, or with less motion, the page shows one picture for each scene. */
export default function Story({ fixes, pictures, children }: { fixes: string[]; pictures: Record<string, string>; children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const box = root.current!, plain = window.matchMedia(PLAIN);
    let room: Room | undefined, stopped = false, frame = 0, at = -1, places: { top: number; end: number; text: number; items: HTMLElement[] }[] = [], view = 0;
    const mouse = [0, 0], soft: [number, number] = [0, 0];
    const clock = box.querySelector<HTMLElement>("[data-clock]"), count = box.querySelector<HTMLElement>("[data-count]"), nowText = box.querySelector<HTMLElement>("[data-now]"), late = box.querySelector<HTMLElement>("[data-late]");
    const panels = NAMES.map((name) => box.querySelector<HTMLElement>(`[data-panel="${name}"]`)!);
    const say = (element: HTMLElement | null, text: string) => { if (element && element.textContent !== text) element.textContent = text; };
    const showNow = () => say(nowText, new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }));
    showNow();
    const minute = setInterval(showNow, 5000);

    const measure = () => {
      view = window.innerHeight;
      places = panels.map((panel) => ({
        top: panel.offsetTop, end: panel.offsetTop + panel.offsetHeight - view,
        // Where the text starts, from the top of the screen
        text: (() => { const block = panel.querySelector<HTMLElement>(".v12-text")!; return block.offsetTop + block.querySelector<HTMLElement>("[data-item]")!.offsetTop; })(),
        items: [...panel.querySelectorAll<HTMLElement>("[data-item]")],
      }));
      const stage = canvas.current!.parentElement!;
      room?.size(stage.clientWidth, stage.clientHeight);
    };
    /** Even numbers are the start of a panel, odd numbers its end. */
    const place = (y: number) => {
      for (let i = 0; i < places.length; i++) {
        const { top, end } = places[i];
        if (y < top) return i * 2 - clamp((top - y) / (top - places[i - 1].end));
        if (y <= end) return i * 2 + (end > top ? (y - top) / (end - top) : 0);
      }
      return places.length * 2 - 1;
    };
    const words = (y: number) => places.forEach(({ top, end, items }, index) => {
      // Text comes in one item after the other, and is gone before the next text comes.
      const come = index ? 1 - (top - y) / (view * 0.52) : 1, go = index < places.length - 1 ? 1 - (y - end) / (view * 0.3) : 1;
      items.forEach((item, order) => {
        const p = Math.min(ease(come * (1 + items.length * 0.07) - order * 0.07), ease(go));
        item.style.opacity = p.toFixed(3);
        item.style.translate = come < 1 ? `0 ${((1 - p) * 34).toFixed(1)}px` : "";
        item.style.visibility = p < 0.01 ? "hidden" : "";
      });
    });
    const draw = (time: number) => {
      frame = requestAnimationFrame(draw);
      if (!room || document.hidden) return;
      const goal = place(window.scrollY);
      at = at < 0 || Math.abs(goal - at) > 3 ? goal : at + (goal - at) * 0.14;
      if (Math.abs(goal - at) < 0.0004) at = goal;
      soft[0] += (mouse[0] - soft[0]) * 0.05; soft[1] += (mouse[1] - soft[1]) * 0.05;
      const index = Math.min(Math.floor(at), NAMES.length * 2 - 2), t = at - index, get = (i: number) => SCENES[NAMES[i >> 1]][i & 1];
      const a = get(index), b = get(index + 1), k = ease(t), rooms: [number, number] = [places[index >> 1].text - 14, places[(index + 1) >> 1].text - 14];
      const minutes = room.draw(a, b, t, time / 1000, soft, rooms);
      box.style.setProperty("--cut", `${(rooms[0] + (rooms[1] - rooms[0]) * k).toFixed(1)}px`);
      box.style.setProperty("--side", (a.side + (b.side - a.side) * k).toFixed(3));
      box.style.setProperty("--veil", VEIL[a.light].map((n, i) => Math.round(n + (VEIL[b.light][i] - n) * k)).join(" "));
      if (a.screen === "fixes" && b.screen === "fixes") {
        const clockNow = Math.min(1140, Math.max(994, minutes - 720));
        say(clock, `${two(clockNow / 60)}:${two(clockNow % 60)}`);
        const done = 1 + fixes.filter((fix, i) => i && +fix.slice(0, 2) * 60 + +fix.slice(3) <= clockNow + 0.5).length;
        say(count, String(done));
        late?.toggleAttribute("data-wait", done < fixes.length);
      }
    };
    const scroll = () => words(window.scrollY);
    const move = (event: PointerEvent) => { if (event.pointerType === "mouse") { mouse[0] = (event.clientX / window.innerWidth) * 2 - 1; mouse[1] = (event.clientY / window.innerHeight) * 2 - 1; } };

    const stop = () => {
      cancelAnimationFrame(frame); frame = 0; at = -1;
      window.removeEventListener("scroll", scroll); window.removeEventListener("pointermove", move);
      delete box.dataset.live; delete box.dataset.ready;
      places.forEach(({ items }) => items.forEach((item) => { item.style.opacity = item.style.translate = item.style.visibility = ""; }));
      say(clock, fixes[fixes.length - 1]); say(count, String(fixes.length)); late?.removeAttribute("data-wait");
    };
    const start = async () => {
      stop();
      if (plain.matches) return;
      box.dataset.live = "";
      measure(); scroll();
      window.addEventListener("scroll", scroll, { passive: true }); window.addEventListener("pointermove", move, { passive: true });
      try {
        if (!room) {
          const { makeRoom } = await import("./room");
          const made = await makeRoom(canvas.current!, fixes, pictures, () => {});
          if (stopped) { made.close(); return; }
          room = made;
          made.later.then(() => { if (!stopped) made.warm(); }).catch(() => {});
        }
        if (plain.matches) return;
        measure(); box.dataset.ready = "";
        cancelAnimationFrame(frame); frame = requestAnimationFrame(draw);
      } catch (error) {
        // No 3D here. The pictures tell the same story.
        console.warn("V12 shows pictures, because 3D did not start.", error);
        stop();
      }
    };
    canvas.current!.addEventListener("webglcontextlost", stop);
    const watch = new ResizeObserver(() => { measure(); if ("live" in box.dataset) scroll(); });
    watch.observe(box);
    window.addEventListener("resize", measure);
    plain.addEventListener("change", start);
    start();
    return () => { stopped = true; clearInterval(minute); stop(); watch.disconnect(); window.removeEventListener("resize", measure); plain.removeEventListener("change", start); room?.close(); };
  }, [fixes, pictures]);

  return (
    <div ref={root} className="v12-story">
      <div className="v12-stage" aria-hidden="true"><canvas ref={canvas} /></div>
      {children}
    </div>
  );
}

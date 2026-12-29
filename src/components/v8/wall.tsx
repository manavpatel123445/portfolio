"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import projects from "@/data/projects";
import { STORIES } from "./work";
import { pose } from "./pose";
import { PLAIN } from "./scroll";

/** One picture for each project. */
const WALL = projects.filter(({ id }) => STORIES[id]);
const COUNT = WALL.length;
/** Degrees between two cards. It fits the size of the wall in v8.css. */
const STEP = 32.7;
const REST = 3400;
const wrap = (n: number) => ((n % COUNT) + COUNT) % COUNT;
/** How many places a card is from the front, the short way round. */
const distance = (index: number, front: number) => Math.min(wrap(index - front), wrap(front - index));

/**
 * A round wall with one real screen for each project. You stand inside it and turn it.
 * WebGL draws the bent screens (wall3d.ts). The CSS cards are the links, and they show their pictures when there is no WebGL.
 */
export default function Wall() {
  const ring = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLAnchorElement | null)[]>([]);
  const turn = useRef({ now: 0, last: 0, to: 0, auto: true, held: false });
  const [front, setFront] = useState(0);

  useEffect(() => {
    const element = ring.current!;
    const state = turn.current;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wall = element.parentElement!;
    let frame = 0, before = 0, shown = 0, seen = true, last = "", born = 0, gone = false;
    let gl: Awaited<ReturnType<typeof import("./wall3d")["createWall"]>> | null = null;
    if (calm) state.auto = false;
    else state.now = STEP * COUNT; // The wall turns into place when the page opens.
    const draw = (time: number) => {
      const passed = Math.min(0.05, (time - before) / 1000);
      before = time;
      state.now = calm ? state.to : state.now + (state.to - state.now) * (1 - Math.exp(-passed * (state.held ? 22 : 4.2)));
      element.style.transform = `translateZ(var(--r)) rotateY(${-state.now}deg)`;
      // A card that leaves on one side comes back on the other, so the wall never ends.
      const place = -state.now / STEP, was = state.last;
      state.last = state.now;
      const list: { spot: number; seen: number }[] = [];
      cards.current.forEach((element, index) => {
        if (!element) return;
        const spot = index + COUNT * Math.round((place - index) / COUNT);
        element.style.transform = `rotateY(${-spot * STEP}deg) translateZ(calc(var(--r) * -1))`;
        const there = Math.min(1, Math.max(0, (COUNT / 2 - Math.abs(spot - place)) / 0.25));
        element.style.opacity = `${there}`;
        list[index] = { spot: spot - place, seen: there };
      });
      const next = wrap(Math.round(place));
      if (next !== shown) { shown = next; setFront(next); }
      if (gl?.ready()) {
        if (!born) { born = time; wall.dataset.three = "true"; }
        // The screens come up one after the other. The front one is first.
        const rise = list.map(({ spot }) => (1 - Math.min(1, Math.max(0, (time - born) / 900 - Math.abs(spot) * 0.22))) ** 3);
        // Nothing moved: nothing to draw.
        const now = `${state.now.toFixed(2)} ${pose.y.toFixed(1)} ${pose.size.toFixed(3)} ${pose.open.toFixed(3)} ${pose.seen.toFixed(3)} ${rise[0].toFixed(3)}${rise[1]?.toFixed(3)}${rise[2]?.toFixed(3)}`;
        if (now !== last) { last = now; gl.draw(list, (state.now - was) / STEP / Math.max(0.008, passed) / 5, rise); }
      }
      if (seen) frame = requestAnimationFrame(draw);
    };
    const start = () => { before = performance.now(); cancelAnimationFrame(frame); frame = requestAnimationFrame(draw); };
    const watch = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; if (seen) start(); });
    watch.observe(element.parentElement!);
    const fit = new ResizeObserver(() => { gl?.resize(); last = ""; });
    const paint = new MutationObserver(() => { gl?.resize(); last = ""; });
    if (!window.matchMedia(PLAIN).matches) void import("./wall3d").then((made) => {
      if (gone) return;
      gl = made.createWall(canvas.current!, wall, card.current!, WALL.map(({ src }) => src), STEP, () => { last = ""; });
      fit.observe(card.current!); fit.observe(wall.closest(".v8-hero")!);
      paint.observe(wall.closest(".v8")!, { attributes: true });
    }).catch(() => { gl = null; }); // Without WebGL the CSS wall stays.
    // Moves to the next screen by itself for two rounds, or until you touch the wall.
    let left = COUNT * 2;
    const timer = setInterval(() => {
      if (!state.auto || !seen || document.hidden || window.scrollY > 20) return;
      if (left-- <= 0) { state.auto = false; return; }
      state.to -= STEP;
    }, REST);
    return () => { gone = true; cancelAnimationFrame(frame); clearInterval(timer); watch.disconnect(); fit.disconnect(); paint.disconnect(); gl?.stop(); };
  }, []);

  const go = useCallback((by: number) => {
    const state = turn.current;
    state.auto = false;
    state.to = (Math.round(state.to / STEP) - by) * STEP;
  }, []);

  const drag = useRef({ x: 0, from: 0, moved: false, speed: 0, last: 0 });
  const down = (event: React.PointerEvent) => {
    if (event.button) return;
    turn.current.auto = false;
    drag.current = { x: event.clientX, from: turn.current.to, moved: false, speed: 0, last: event.clientX };
    turn.current.held = true;
  };
  const move = (event: React.PointerEvent) => {
    const { x, from, moved, last } = drag.current;
    if (!turn.current.held) return;
    if (!moved && Math.abs(event.clientX - x) < 6) return;
    if (!moved) event.currentTarget.setPointerCapture(event.pointerId);
    const width = card.current?.offsetWidth ?? 500;
    drag.current.moved = true;
    drag.current.speed = event.clientX - last;
    drag.current.last = event.clientX;
    turn.current.to = from + ((event.clientX - x) / width) * STEP;
  };
  const up = () => {
    if (!turn.current.held) return;
    turn.current.held = false;
    const width = card.current?.offsetWidth ?? 500;
    const throwBy = (drag.current.speed * 7 / width) * STEP;
    turn.current.to = Math.round((turn.current.to + (drag.current.moved ? throwBy : 0)) / STEP) * STEP;
  };

  return (
    <div className="v8-wall-area">
      <canvas ref={canvas} className="v8-3d" aria-hidden="true" />
      <div
        className="v8-wall" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onClickCapture={(event) => { if (drag.current.moved) { event.preventDefault(); event.stopPropagation(); drag.current.moved = false; } }}
        onFocusCapture={() => { turn.current.auto = false; }}
        role="group" aria-label="Screens from my projects"
      >
        <div ref={card} className="v8-size" aria-hidden />
        <div ref={ring} className="v8-ring">
          {WALL.map(({ id, title, src }, index) => {
            const far = distance(index, front);
            return (
              <Link
                key={id} ref={(node) => { cards.current[index] = node; }} href={`/v8/${id}`} draggable={false} tabIndex={far ? -1 : 0} aria-hidden={far > 0}
                aria-label={`${title}: read the story`} data-front={far === 0}
                onClick={(event) => { if (far) { event.preventDefault(); go(wrap(index - front) <= COUNT / 2 ? far : -far); } }}
                className="v8-card" style={{ transform: `rotateY(${-index * STEP}deg) translateZ(calc(var(--r) * -1))` }}
              >
                <img src={src} alt={`${title} home page`} width={1450} height={1000} draggable={false} />
              </Link>
            );
          })}
        </div>
      </div>
      <div className="v8-turn">
        <button type="button" onClick={() => go(-1)} aria-label="Project before"><ArrowLeft aria-hidden /></button>
        <Link href={`/v8/${WALL[front].id}`} className="v8-now">{WALL[front].title}</Link>
        <button type="button" onClick={() => go(1)} aria-label="Next project"><ArrowRight aria-hidden /></button>
      </div>
    </div>
  );
}

"use client";
import { useEffect, useRef } from "react";
import { Camera, Check } from "lucide-react";
import { clamp, during, PLAIN } from "./scroll";
import { pose } from "./pose";

// CHANGE THE WORDS HERE. One booking goes from the website to the server to the app.
const PARTS = [
  { word: "Website", text: "The part people see. Here they pick a camera and the days." },
  { word: "Server", text: "The part that answers. It checks everything and saves the booking." },
  { word: "App", text: "The part in your pocket. The booking is ready to show." },
];
const DAYS = [10, 11, 12, 13];
const CHECKS = [["Is the camera free?", "Yes"], ["How many days?", `${DAYS.length}`], ["Save the booking", "Saved"]];

/** How far the scroll goes, in steps. Step 1 is the website, 2 the server, 3 the app. */
const LENGTH = 3;
/** When each part comes in and goes out. The next one starts before the last one is gone, so the shape is never empty. */
const SHOW = [[0.2, 0.34], [1.2, 1.36], [2.26, 2.42]];
const HIDE = [[1.1, 1.26], [2.16, 2.32], [9, 10]];
const WORDS = [[0.14, 0.46], [1.08, 1.4], [2.12, 2.46]];
const MORPH = [[0.04, 0.46], [1.1, 1.4], [2.14, 2.46]];
/** Out of focus and see-through at 0, sharp at 1. */
const focus = (item: HTMLElement, amount: number, move: number) => {
  item.style.opacity = `${amount}`;
  item.style.filter = amount > 0 && amount < 1 ? `blur(${(1 - amount) * 16}px)` : "none";
  item.style.transform = `translate3d(0, ${(1 - amount) * move}%, 0)`;
};

/**
 * The first screen stays still while you scroll. The screen at the front of the wall grows and becomes a website,
 * the website breaks into the three parts of a server, and they join again as a phone.
 */
export default function Intro({ children }: { children: React.ReactNode }) {
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = section.current!;
    const plain = window.matchMedia(PLAIN);
    const all = (name: string) => [...element.querySelectorAll<HTMLElement>(name)];
    const [hero] = all(".v8-hero"), [stage] = all(".v8-stage"), [wall] = all(".v8-wall"), [turn] = all(".v8-turn"), [hello] = all(".v8-hello"), [size] = all(".v8-size"), [line] = all(".v8-line"), [notes] = all(".v8-notes");
    const name = all(".v8-name span"), words = all(".v8-line p"), texts = all(".v8-notes p"), slabs = all(".v8-slab"), layers = all(".v8-layer");
    const days = all("[data-pick]"), checks = all(".v8-check"), [tick] = all(".v8-tick");
    const moved = [hero, stage, wall, turn, hello, ...name, ...words, ...texts, ...slabs, ...layers, tick];
    type Box = { x: number; y: number; w: number; h: number; gap: number; r: number };
    let boxes: Box[] = [], view = 0, frame = 0, now = -1;

    /** Where the thing is, and how big, at each step. */
    const measure = () => {
      wall.style.transform = "";
      view = stage.offsetHeight;
      hero.style.top = `${Math.min(0, view - hero.offsetHeight)}px`;
      const wide = stage.offsetWidth, beside = wide >= 900;
      const from = stage.getBoundingClientRect(), card = size.getBoundingClientRect();
      const top = line.offsetTop + line.offsetHeight + view * 0.015, room = (beside ? view - 76 : notes.offsetTop - view * 0.03) - top;
      const middle = wide / 2, most = beside ? wide - (notes.offsetLeft + notes.offsetWidth + 28) * 2 : wide - 40;
      const siteW = Math.min(most, room * 1.45), serverW = Math.min(most, room * 1.5), serverH = Math.min(room - 28, serverW / 1.15);
      // On a wide screen the words are at the side, so the parts can be bigger.
      const phoneH = room, phoneW = phoneH * 0.5;
      boxes = [
        { x: middle, y: card.top - from.top + card.width / 2.9, w: card.width, h: card.width / 1.45, gap: 0, r: card.width * 0.028 },
        { x: middle, y: top + room / 2, w: siteW, h: siteW / 1.45, gap: 0, r: 18 },
        { x: middle, y: top + room / 2, w: serverW, h: serverH, gap: 14, r: 18 },
        { x: middle, y: top + phoneH / 2, w: phoneW, h: phoneH, gap: 0, r: phoneW * 0.13 },
      ];
    };

    const draw = () => {
      frame = 0;
      const { top, height } = element.getBoundingClientRect();
      if (top + height < -view) return;
      const goal = clamp((Math.min(0, view - hero.offsetHeight) - top) / (height - hero.offsetHeight)) * LENGTH;
      now = now < 0 || Math.abs(goal - now) < 0.0008 || Math.abs(goal - now) > 0.8 ? goal : now + (goal - now) * 0.18;

      // The first screen goes away.
      const go = during(now, [0, 0.24]);
      name.forEach((word) => focus(word, 1 - go, -30));
      const bye = during(now, [0, 0.2]);
      for (const item of [turn, hello]) { item.style.opacity = `${1 - bye}`; item.style.visibility = bye === 1 ? "hidden" : ""; }
      hello.style.transform = `translate3d(0, ${bye * 40}px, 0)`;

      // The thing in the middle changes its shape.
      let box = boxes[0];
      MORPH.forEach((when, index) => {
        const t = during(now, when), a = box, b = boxes[index + 1];
        const mix = (key: keyof Box) => a[key] + (b[key] - a[key]) * t;
        box = { x: mix("x"), y: mix("y"), w: mix("w"), h: mix("h"), gap: mix("gap"), r: mix("r") };
      });
      const fade = during(now, [0.2, 0.38]);
      wall.style.transform = now ? `translate3d(0, ${box.y - boxes[0].y}px, 0) scale(${box.w / boxes[0].w})` : "";
      wall.style.opacity = `${1 - fade}`;
      Object.assign(pose, { y: box.y - boxes[0].y, size: box.w / boxes[0].w, open: during(now, [0, 0.3]), seen: 1 - fade });
      wall.style.visibility = fade === 1 ? "hidden" : "";
      wall.style.pointerEvents = now > 0.05 ? "none" : "";
      const solid = during(now, [0.08, 0.21]);
      slabs.forEach((slab, index) => {
        const third = box.h / 3, inner = box.r * Math.min(1, box.gap / 8);
        Object.assign(slab.style, {
          opacity: `${solid}`, left: `${box.x - box.w / 2}px`, width: `${box.w}px`,
          top: `${box.y - box.h / 2 + index * third + (index - 1) * box.gap}px`, height: `${third + (box.gap < 1 && index < 2 ? 1 : 0)}px`,
          borderRadius: index === 0 ? `${box.r}px ${box.r}px ${inner}px ${inner}px` : index === 2 ? `${inner}px ${inner}px ${box.r}px ${box.r}px` : `${inner}px`,
        });
      });

      PARTS.forEach((_, index) => {
        const come = during(now, WORDS[index]), leave = index < 2 ? during(now, WORDS[index + 1]) : 0;
        if (leave) focus(words[index], clamp(1 - leave * 1.7), -30); else focus(words[index], clamp(come * 1.7 - 0.7), 30);
        texts[index].style.opacity = `${clamp(come * 2 - 1) * (1 - clamp(leave * 2))}`;
        const shown = during(now, SHOW[index]) * (1 - during(now, HIDE[index]));
        layers[index].style.opacity = `${shown}`;
        layers[index].style.visibility = shown ? "visible" : "hidden";
        if (shown) Object.assign(layers[index].style, { left: `${box.x - box.w / 2}px`, top: `${box.y - box.h / 2 - box.gap}px`, width: `${box.w}px`, height: `${box.h + box.gap * 2}px` });
      });
      days.forEach((day, index) => { day.dataset.on = `${now > 0.52 + index * 0.08}`; });
      checks.forEach((check, index) => { check.dataset.on = `${now > 1.44 + index * 0.14}`; });
      tick.style.transform = `scale(${during(now, [2.44, 2.66])})`;
      if (now !== goal) ask();
    };
    const ask = () => { if (!frame && !plain.matches) frame = requestAnimationFrame(draw); };
    const setup = () => {
      cancelAnimationFrame(frame); frame = 0; now = -1;
      if (plain.matches) moved.forEach((item) => item.removeAttribute("style"));
      else { measure(); ask(); }
      if (plain.matches) Object.assign(pose, { y: 0, size: 1, open: 0, seen: 1 });
    };
    setup();
    // The name gets its size after the fonts load, and that moves the wall.
    const watch = new ResizeObserver(setup);
    watch.observe(hero); watch.observe(line); watch.observe(size); watch.observe(name[0]);
    window.addEventListener("scroll", ask, { passive: true });
    plain.addEventListener("change", setup);
    return () => { cancelAnimationFrame(frame); watch.disconnect(); window.removeEventListener("scroll", ask); plain.removeEventListener("change", setup); };
  }, []);

  return (
    <section ref={section} className="v8-intro v8-dark">
      <div className="v8-hero">
        {children}
        <div className="v8-stage" aria-hidden="true">
          <div className="v8-line">{PARTS.map(({ word }) => <p key={word}>{word}</p>)}</div>
          <div className="v8-slab" /><div className="v8-slab" /><div className="v8-slab" />
          <div className="v8-layer v8-site">
            <div className="v8-dots"><i /><i /><i /></div>
            <div className="v8-item"><Camera strokeWidth={1.1} /><b>Rent a camera</b></div>
            <div className="v8-days">{Array.from({ length: 28 }, (_, index) => index + 1).map((day) => <span key={day} data-pick={DAYS.includes(day) || undefined}>{day}</span>)}</div>
          </div>
          <div className="v8-layer v8-server">{CHECKS.map(([ask, answer]) => <div key={ask} className="v8-check"><span>{ask}</span><b>{answer}</b></div>)}</div>
          <div className="v8-layer v8-phone">
            <i />
            <div className="v8-tick"><Check strokeWidth={3} /></div>
            <b>Booked</b>
            <span>One camera, {DAYS.length} days</span>
          </div>
          <div className="v8-notes">{PARTS.map(({ word, text }) => <p key={word}>{text}</p>)}</div>
        </div>
      </div>
    </section>
  );
}

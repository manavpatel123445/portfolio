"use client";
import Link from "next/link";
import { Fragment, useEffect, useRef } from "react";
import { config } from "@/data/config";
import { SKILLS, type Layer } from "@/data/constants";
import { clamp, during, PLAIN } from "../v8/scroll";

// CHANGE THE WORDS HERE. One line for each part of the product, in the order you see them.
const ROLE = "Full-stack and mobile developer";
const PARTS: { layer: Layer; title: string; most: number }[] = [
  { layer: "mobile", title: "The app people hold", most: 5 },
  { layer: "web", title: "The website the team uses", most: 5 },
  { layer: "backend", title: "The server that does the work", most: 6 },
];
/** The names on the server and on the phone in the drawing. */
const DRAWN = { units: ["Sign-in", "Search", "Payment", "Photos"], app: ["Near you", "Book it"] };
/** How far the scroll goes. The parts come together until 1, and then each part has one step. */
const LENGTH = 3.9;
/** When each text is there. */
const SAYS = [[0.92, 1.12, 1.66, 1.82], [1.92, 2.12, 2.72, 2.88], [2.98, 3.18, 9, 10]];
const names = (layer: Layer, most: number) => Object.values(SKILLS).filter((skill) => skill.layer === layer).slice(0, most).map(({ label }) => label).join(", ");

/** The first screen: a product with all its parts apart. When you scroll, the parts come together, and the eye goes to the app, the website and the server. */
export default function Hero({ picture }: { picture: string }) {
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = section.current!, plain = window.matchMedia(PLAIN);
    const canvas = element.querySelector("canvas")!, hello = element.querySelector<HTMLElement>(".v7-hello")!, says = [...element.querySelectorAll<HTMLElement>(".v7-say")];
    let frame = 0, now = -1, aim = 0, tilt = 0, born = 0, gone = false, machine: ReturnType<typeof import("./machine")["createMachine"]> | null = null;

    const draw = (clock: number) => {
      frame = 0;
      const box = element.getBoundingClientRect(), view = window.innerHeight, still = plain.matches;
      if (box.bottom < -40) return;
      const goal = still ? 1 : clamp(-box.top / Math.max(1, box.height - view)) * LENGTH;
      now = still || now < 0 || Math.abs(goal - now) > 1.4 || Math.abs(goal - now) < 0.0008 ? goal : now + (goal - now) * 0.14;
      tilt += (aim - tilt) * 0.08;
      if (machine && !born) born = clock;
      const enter = still ? 1 : clamp((clock - born) / 1500);

      if (!still) {
        // The hello leaves line by line. The last line goes first.
        const lines = [...hello.children] as HTMLElement[];
        lines.forEach((line, index) => {
          const go = during(now, [0.08 + (lines.length - 1 - index) * 0.06, 0.42 + (lines.length - 1 - index) * 0.06]);
          line.style.opacity = `${1 - go}`; line.style.transform = `translate3d(0, ${go * -14}svh, 0)`;
        });
        hello.style.visibility = now > 0.62 ? "hidden" : "";
        says.forEach((say, index) => {
          const [a, b, c, d] = SAYS[index];
          say.style.visibility = now > a && now < d ? "visible" : "hidden";
          const words = [...say.querySelectorAll<HTMLElement>("[data-word]")];
          words.forEach((word, k) => {
            const late = (k / words.length) * 0.12, come = during(now, [a + late, b + late]), leave = during(now, [c + late * 0.5, d - 0.06 + late * 0.5]);
            word.style.transform = `translate3d(0, ${(1 - come) * 118 - leave * 118}%, 0)`; word.style.opacity = `${come * (1 - leave)}`;
          });
        });
      }
      if (machine) {
        const step = Math.max(0, now - 0.4) < 0.6 ? during(now, [0.62, 1.12]) : now < 2 ? 1 + during(now, [1.66, 2.1]) : 2 + during(now, [2.72, 3.16]);
        machine.draw({
          step: still ? 0 : step, apart: still ? 0 : (1 - during(now, [0.02, 0.86])) * (1 + (1 - enter) ** 3 * 0.35),
          real: still ? 1 : during(now, [2.14, 2.6]), signal: still ? 0 : clamp((now - 0.8) / 0.5) < 1 ? clamp((now - 0.8) / 0.5) : clamp((now - 2.95) / 0.9), lit: still ? 0 : clamp((now - 3.2) / 0.75), tilt: still ? 0 : tilt,
        });
      }
      if (now !== goal || enter < 1 || Math.abs(aim - tilt) > 0.0006) ask();
    };
    const ask = () => { if (!frame && !gone) frame = requestAnimationFrame(draw); };
    const setup = () => {
      now = -1; machine?.resize();
      if (plain.matches) [hello, ...hello.children, ...says, ...element.querySelectorAll("[data-word]")].forEach((item) => (item as HTMLElement).removeAttribute("style"));
      ask();
    };
    const look = (event: PointerEvent) => { if (event.pointerType === "mouse") { aim = (event.clientX / window.innerWidth - 0.5) * 0.3; ask(); } };

    setup();
    void Promise.all([import("./machine"), document.fonts.ready]).then(([{ createMachine }]) => {
      if (gone) return;
      machine = createMachine(canvas, picture, DRAWN, getComputedStyle(element).fontFamily, ask);
      machine.resize(); element.dataset.three = "true"; ask();
    }).catch(() => { element.dataset.flat = "true"; }); // Without WebGL there is a normal picture.
    const watch = new ResizeObserver(setup); watch.observe(canvas);
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("pointermove", look, { passive: true });
    plain.addEventListener("change", setup);
    return () => {
      gone = true; cancelAnimationFrame(frame); watch.disconnect(); machine?.stop();
      window.removeEventListener("scroll", ask); window.removeEventListener("pointermove", look); plain.removeEventListener("change", setup);
    };
  }, [picture]);

  return (
    <section ref={section} className="v7-hero">
      <div className="v7-stage">
        <canvas aria-hidden="true" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={picture} alt="" width={1450} height={1000} className="v7-flat" />
        <div className="v7-hello">
          <h1>{config.author.split(" ").map((word) => <span key={word}>{word} </span>)}</h1>
          <p className="v7-role">{ROLE}</p>
          <p className="v7-buttons"><Link href="/resume" className="v7-button">View resume</Link><a href="#contact" className="v7-link">Contact</a></p>
        </div>
        {PARTS.map(({ layer, title, most }) => (
          <div key={layer} className="v7-say">
            <h2>{title.split(" ").map((word, index) => <Fragment key={index}><span className="v7-mask"><span data-word>{word}</span></span>{" "}</Fragment>)}</h2>
            <p><span className="v7-mask"><span data-word>{names(layer, most)}</span></span></p>
          </div>
        ))}
      </div>
    </section>
  );
}

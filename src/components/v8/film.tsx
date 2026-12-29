"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useRef } from "react";
import projects, { builtWith } from "@/data/projects";
import { clamp, during, ease, PLAIN } from "./scroll";
import { STORIES } from "./work";

const SCENES = projects.filter(({ id }) => STORIES[id]);
/** Where each part of a scene starts and ends, from 0 to 1. The next scene comes up over this one in LEAVE. */
const FOCUS = [-0.14, 0.06], SHRINK = [0.16, 0.38], WORK = [0.38, 0.6], LEAVE = [0.74, 1];
/** The last scene has nothing after it, so it is shorter. Keep it the same as in v8.css. */
const TAIL = 0.24;
const LENGTH = SCENES.length - TAIL;

/**
 * The screen stays still while the projects change. In each scene the picture fills the screen and the title comes into focus.
 * Then the picture gets small and the work appears line by line.
 */
export default function Film() {
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = section.current!;
    const plain = window.matchMedia(PLAIN);
    const all = <T extends HTMLElement>(name: string, root: HTMLElement = element) => [...root.querySelectorAll<T>(name)];
    const scenes = all(".v8-scene").map((scene) => ({
      scene, picture: all(".v8-picture", scene)[0], shade: all(".v8-shade", scene)[0], big: all(".v8-big-title", scene)[0], words: all(".v8-words", scene)[0], name: all("h2", scene)[0], lines: all("li", scene),
    }));
    const bars = all(".v8-bar");
    const buttons = all<HTMLAnchorElement>(".v8-rail a");
    let frame = 0, now = -1;
    /** How the big name must move and shrink to become the small name. */
    let paths: { x: number; y: number; scale: number }[] = [];
    const measure = () => {
      paths = scenes.map(({ big, words, name }) => {
        const title = big.firstElementChild as HTMLElement;
        return {
          x: words.offsetLeft + name.offsetLeft + name.offsetWidth / 2 - (title.offsetLeft + title.offsetWidth / 2),
          y: words.offsetTop + name.offsetTop + name.offsetHeight / 2 - (title.offsetTop + title.offsetHeight / 2),
          scale: name.offsetWidth / title.offsetWidth,
        };
      });
    };

    const draw = () => {
      frame = 0;
      const { top, height } = element.getBoundingClientRect();
      const view = window.innerHeight, wide = window.innerWidth;
      if (top > view * 1.2 || top < -height - view) return;
      const goal = clamp(-top / (height - view)) * LENGTH;
      now = now < 0 || Math.abs(goal - now) < 0.0008 || Math.abs(goal - now) > 0.8 ? goal : now + (goal - now) * 0.18;
      const arrive = clamp(1 - top / view);

      scenes.forEach(({ scene, picture, shade, big, words, name, lines }, index) => {
        const last = index === scenes.length - 1, before = LEAVE[0] - 1;
        const t = index === 0 && now === 0 ? before * (1 - arrive) : now - index;
        const seen = index === 0 ? t < 1 : t > before && (t < 1 || last);
        scene.style.visibility = seen ? "visible" : "hidden";
        if (!seen) return;
        // The next scene comes up over this one, at the speed of your scroll.
        const enter = index === 0 ? 1 : clamp((t - before) / -before);
        const focus = during(t, FOCUS), shrink = during(t, SHRINK);
        const leave = last ? 0 : clamp((t - LEAVE[0]) / (LEAVE[1] - LEAVE[0]));
        scene.style.transform = `translate3d(0, ${(1 - enter) * 100 - leave * 18}%, 0)`;
        scene.style.pointerEvents = shrink > 0.9 && leave < 0.5 ? "auto" : "none";

        // The picture is laid out for the full screen, and made smaller to sit beside the words.
        const w = picture.offsetWidth;
        const beside = wide >= 900;
        const cardWidth = beside ? Math.min(wide * 0.54, view * 1.05) : Math.min(wide - 40, view * (view >= 900 ? 0.62 : 0.435));
        const small = cardWidth / w;
        const x = beside ? wide * 0.97 - cardWidth / 2 - wide / 2 : 0;
        const y = beside ? 0 : 76 + cardWidth / 2.9 - view / 2;
        const zoom = 1.16 - 0.1 * during(t, [-0.1, SHRINK[0]]);
        const scale = zoom + (small - zoom) * shrink;
        picture.style.transform = `translate3d(${x * shrink}px, ${y * shrink}px, 0) scale(${scale})`;
        picture.style.borderRadius = `${(14 * shrink) / scale}px`;
        // The picture is soft while the big name is on it, so its words do not mix with the name.
        const soft = 1 - during(t, [SHRINK[0] + 0.04, SHRINK[1] - 0.04]);
        picture.style.filter = soft ? `blur(${soft * 5}px)` : "none";
        shade.style.opacity = `${(1 - during(t, [SHRINK[0] + 0.1, SHRINK[1]])) * (0.92 - 0.06 * focus)}`;

        // The big name moves to its place beside the picture, and there the real heading takes over.
        const { x: nameX, y: nameY, scale: nameScale } = paths[index];
        const [title, summary] = big.children as unknown as HTMLElement[];
        const go = during(t, [SHRINK[0], SHRINK[1] - 0.06]), landed = go === 1;
        big.style.opacity = landed ? "0" : `${focus}`;
        big.style.filter = focus < 1 ? `blur(${(1 - focus) * 18}px)` : "none";
        title.style.transform = `translate3d(${nameX * go}px, ${nameY * go}px, 0) scale(${1 + (nameScale - 1) * go})`;
        summary.style.opacity = `${1 - during(t, [SHRINK[0], SHRINK[0] + 0.06])}`;
        name.style.opacity = landed ? "1" : "0";
        const show = during(t, [SHRINK[1] - 0.09, SHRINK[1]]);
        for (const item of words.children as unknown as HTMLElement[]) if (item !== name) item.style.opacity = `${show}`;
        const lit = clamp((t - WORK[0]) / (WORK[1] - WORK[0])) * lines.length;
        lines.forEach((line, i) => { line.dataset.on = `${lit > i + 0.2}`; });
      });
      bars.forEach((bar, index) => { bar.style.transform = `scaleX(${clamp((now - index) / (index === scenes.length - 1 ? 1 - TAIL : 1))})`; });
      buttons.forEach((button, index) => { button.setAttribute("aria-current", `${Math.min(scenes.length - 1, Math.floor(now + 0.1)) === index}`); });
      if (now !== goal) ask();
    };
    const ask = () => { if (!frame && !plain.matches) frame = requestAnimationFrame(draw); };
    const setup = () => {
      cancelAnimationFrame(frame); frame = 0; now = -1;
      if (plain.matches) {
        for (const { scene, picture, shade, big, words, lines } of scenes) {
          [scene, picture, shade, big, words, ...big.children, ...words.children].forEach((item) => item.removeAttribute("style"));
          lines.forEach((line) => { line.dataset.on = "true"; });
        }
      } else { measure(); ask(); }
    };
    setup();
    window.addEventListener("scroll", ask, { passive: true });
    // The names change size when the fonts load and when the window changes.
    const watch = new ResizeObserver(setup);
    watch.observe(element.firstElementChild!);
    scenes.forEach(({ name, words }) => { watch.observe(name); watch.observe(words); });
    plain.addEventListener("change", setup);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", ask); watch.disconnect(); plain.removeEventListener("change", setup); };
  }, []);

  /** Goes to the moment when the work of this project is on the screen. */
  const jump = (event: React.MouseEvent, index: number) => {
    if (window.matchMedia(PLAIN).matches) return;
    event.preventDefault();
    const element = section.current!;
    const start = element.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: start + ((index + 0.67) / LENGTH) * (element.offsetHeight - window.innerHeight), behavior: "smooth" });
  };

  return (
    <section ref={section} id="work" className="v8-film v8-dark" aria-label="Work" style={{ "--scenes": SCENES.length } as React.CSSProperties}>
      <div className="v8-screen-stays">
        {SCENES.map((project, index) => {
          const { id, title, src, summary, did, live, github } = project;
          return (
            <article key={id} id={`work-${id}`} className="v8-scene" aria-label={title} onFocus={(event) => { if (!event.currentTarget.style.pointerEvents.includes("auto")) jump(event as unknown as React.MouseEvent, index); }}>
              <img src={src} alt={`${title} home page`} width={1450} height={1000} className="v8-picture" />
              <div className="v8-shade" />
              <div className="v8-big-title" aria-hidden="true"><p className="v8-title">{title}</p><p>{summary}</p></div>
              <div className="v8-words">
                <h2 className="v8-title">{title}</h2>
                <div className="v8-did">
                  <h3>What I did</h3>
                  <ul>{did.map((work) => <li key={work} data-on="true">{work}</li>)}</ul>
                </div>
                <p className="v8-built">Built with {builtWith(project)}</p>
                <p className="v8-buttons">
                  <Link href={`/v8/${id}`} className="v8-button">Read the story<span className="sr-only"> of {title}</span></Link>
                  {live && <a href={live} target="_blank" rel="noopener" className="v8-button plain">Open {title}</a>}
                  {github && <a href={github} target="_blank" rel="noopener" className="v8-button plain">See the code</a>}
                </p>
              </div>
            </article>
          );
        })}
        <nav className="v8-rail" aria-label="Projects">
          {SCENES.map(({ id, title }, index) => <a key={id} href={`#work-${id}`} onClick={(event) => jump(event, index)}><span className="v8-track"><span className="v8-bar" /></span>{title}</a>)}
        </nav>
      </div>
    </section>
  );
}

"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { config } from "@/data/config";
import { EDUCATION, EXPERIENCE, LAYERS, SKILLS, type Layer } from "@/data/constants";
import projects, { builtWith, type Project } from "@/data/projects";
import { cn } from "@/lib/utils";
import Reveal, { Words } from "../motion/reveal";
import { SOCIALS } from "../social/social-media-icons";
import { clamp, during, PLAIN } from "../v8/scroll";
import Drawings from "./drawing";
import Hero from "./hero";
import { SCENES, type Scene } from "./scenes";

// The order on the page. A new project is added at the end.
const ORDER = ["gearloop", "eventify", "camera"];
const rank = ({ id }: Project) => (ORDER.indexOf(id) + 1 || ORDER.length + 1);

export default function V7Page({ className }: { className: string }) {
  const drawn = projects.filter(({ id }) => SCENES[id]).sort((a, b) => rank(a) - rank(b));
  return (
    <div className={cn("v7", className)}>
      <Reveal />
      <Top />
      <main>
        <Hero picture={drawn[0].src} />
        <section id="work" aria-label="Work">
          {drawn.map((project) => <Work key={project.id} project={project} scene={SCENES[project.id]} />)}
        </section>
        <Skills />
        <Experience />
      </main>
      <Contact />
    </div>
  );
}

function Top() {
  return (
    <header className="v7-top">
      <a href="#work" className="sr-only focus:not-sr-only">Go to the work</a>
      <p>{config.author}</p>
      <nav aria-label="Page">
        {[["Work", "#work"], ["Skills", "#skills"], ["Experience", "#experience"], ["Contact", "#contact"]].map(([name, href]) => <a key={href} href={href}>{name}</a>)}
      </nav>
    </header>
  );
}

/** The part of the scroll for the steps. After it, the drawing turns into the real screen. */
const STEPS = 0.76;

/** One project: the drawing stays on the screen while you scroll, and each step lights up. Then comes the real screen, and then the result. */
function Work({ project, scene }: { project: Project; scene: Scene }) {
  const { title, summary, problem, part, result, live, github, id } = project;
  const place = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [step, setStep] = useState(-1);
  const steps = scene.steps ?? [];
  const count = steps.length;

  useEffect(() => {
    const element = place.current!, plain = window.matchMedia(PLAIN);
    let frame = 0, now = -1;
    const draw = () => {
      frame = 0;
      const { top, height } = element.getBoundingClientRect(), view = window.innerHeight;
      if (plain.matches) { element.style.setProperty("--real", "1"); setStep(-1); return; }
      if (top > view * 1.5 || top + height < -view * 0.5) return;
      const goal = clamp(-top / (height - view));
      now = now < 0 || Math.abs(goal - now) < 0.001 ? goal : now + (goal - now) * 0.2;
      element.style.setProperty("--real", during(now, [STEPS + 0.02, 0.96]).toFixed(4));
      element.style.setProperty("--come", during(1 - top / view, [0.25, 0.95]).toFixed(4));
      setStep(count && now > 0.02 && now < STEPS + 0.05 ? Math.min(count - 1, Math.floor((now / STEPS) * count)) : -1);
      if (now !== goal) ask();
    };
    const ask = () => { if (!frame) frame = requestAnimationFrame(draw); };
    const load = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setNear(true); load.disconnect(); } }, { rootMargin: "80% 0px" });
    load.observe(element);
    ask();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    plain.addEventListener("change", ask);
    return () => { cancelAnimationFrame(frame); load.disconnect(); window.removeEventListener("scroll", ask); window.removeEventListener("resize", ask); plain.removeEventListener("change", ask); };
  }, [count]);

  return (
    <article className="v7-work">
      <div ref={place} className="v7-long" style={{ "--steps": count } as React.CSSProperties}>
        <div className="v7-stays">
          <div className="v7-title">
            <h2>{title}</h2>
            <p>{summary}</p>
          </div>
          <div className="v7-drawing" role="img" aria-label={`Drawing of ${title}: ${Object.values(scene.parts).map(({ label }) => label).join(", ")}. It turns into the real screen.`}>
            <Drawings id={id} scene={scene} real={near} step={step} />
          </div>
          <ol className="v7-steps">
            {steps.map(({ text }, index) => <li key={text} data-on={index === step} data-gone={index < step || undefined}><b>{index + 1}</b><span>{text}</span></li>)}
          </ol>
        </div>
      </div>
      <div className="v7-facts">
        <div data-reveal="words"><h3><span className="sr-only">The result: </span><Words text={result} /></h3></div>
        <div data-reveal>
          <dl data-item><dt>The problem</dt><dd>{problem}</dd></dl>
          <dl data-item><dt>My part</dt><dd>{part}</dd></dl>
          <dl data-item className="quiet"><dt>Built with</dt><dd>{builtWith(project)}</dd></dl>
          {(live || github) && (
            <p data-item className="v7-buttons">
              {live && <a className="v7-button" href={live} target="_blank" rel="noopener">Open {title}</a>}
              {github && <a className={live ? "v7-link" : "v7-button plain"} href={github} target="_blank" rel="noopener">Read the code</a>}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

function Skills() {
  return (
    <section id="skills" className="v7-page">
      <h2 data-reveal="words"><Words text="Skills" /></h2>
      <dl className="v7-skills">
        {(Object.keys(LAYERS) as Layer[]).map((layer) => (
          <div key={layer}>
            <dt>{LAYERS[layer].label}</dt>
            <dd data-reveal>{Object.values(SKILLS).filter((skill) => skill.layer === layer).map(({ label }) => <span key={label}>{label}</span>)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Experience() {
  return (
    <section id="experience" className="v7-page">
      <h2 data-reveal="words"><Words text="Experience" /></h2>
      <ol className="v7-jobs">
        {EXPERIENCE.map(({ id, periods, title, company, description }) => (
          <Job key={id} when={periods.map(({ start, end }) => `${start} to ${end.toLowerCase()}`).join(", ")} title={title} place={company}>
            <ul>{description.map((text) => <li key={text} data-item>{text}</li>)}</ul>
          </Job>
        ))}
        {EDUCATION.map(({ title, place, period }) => <Job key={title} when={period} title={title} place={place} />)}
      </ol>
    </section>
  );
}

function Job({ when, title, place, children }: { when: string; title: string; place: string; children?: React.ReactNode }) {
  return (
    <li data-reveal>
      <p data-item>{when}</p>
      <div><h3 data-item>{title}</h3><p data-item>{place}</p>{children}</div>
    </li>
  );
}

function Contact() {
  const [label, setLabel] = useState("Copy email");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(config.email);
      setLabel("Email copied");
    } catch {
      setLabel("Select the email to copy it");
    }
    setTimeout(() => setLabel("Copy email"), 2000);
  };
  return (
    <footer id="contact" className="v7-contact">
      <h2 data-reveal="words"><Words text="Tell me about the job." /></h2>
      <div data-reveal>
        <a data-item href={`mailto:${config.email}`} className="v7-mail">{config.email}</a>
        <div data-item className="v7-buttons">
          <button type="button" className="v7-button" onClick={copy}><span aria-live="polite">{label}</span></button>
          <Link href="/resume" className="v7-link">View resume</Link>
          {SOCIALS.map(({ name, href }) => <a key={name} href={href} target="_blank" rel="noopener" className="v7-link">{name}</a>)}
        </div>
        <p data-item className="v7-credit">
          {config.author}, {config.location}. Built on code from <a href="https://github.com/Naresh-Khatri/3d-portfolio" target="_blank" rel="noopener">3D Portfolio by Naresh Khatri</a>.
        </p>
      </div>
    </footer>
  );
}

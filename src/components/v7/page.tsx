"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { config } from "@/data/config";
import { EDUCATION, EXPERIENCE, LAYERS, SKILLS, type Layer } from "@/data/constants";
import projects, { builtWith, type Project } from "@/data/projects";
import { cn } from "@/lib/utils";
import { SOCIALS } from "../social/social-media-icons";
import Drawings from "./drawing";
import { SCENES, type Scene, type Step } from "./scenes";

// CHANGE THE WORDS HERE.
const ROLE = "full-stack and mobile developer";
const INTRO = "I build the app people hold, the server that does the work, and the website the team uses every day.";

type Shape = "full" | "side" | "half" | "flip";
// The order on the page, and how much space each project gets. A new project is added at the end.
const SHAPES: Record<string, Shape> = { gearloop: "full", eventify: "full", camera: "side" };
const ORDER = Object.keys(SHAPES);
const rank = ({ id }: Project) => (ORDER.indexOf(id) + 1 || ORDER.length + 1);

export default function V7Page({ className }: { className: string }) {
  const drawn = projects.filter(({ id }) => SCENES[id]).sort((a, b) => rank(a) - rank(b));
  return (
    <div className={cn("v7", className)}>
      <div className="mx-auto max-w-[88rem] px-5 md:px-10">
        <Top />
        <main>
          <Intro />
          <section id="work" aria-label="Work" className="grid scroll-mt-8 gap-x-14 gap-y-28 md:grid-cols-2 md:gap-y-44">
            <h2 className="sr-only">Work</h2>
            {drawn.map((project, index) => (
              <Work key={project.id} project={project} scene={SCENES[project.id]} shape={SHAPES[project.id] ?? "full"} first={index === 0} />
            ))}
          </section>
          <Skills />
          <Experience />
        </main>
      </div>
      <Contact />
    </div>
  );
}

function Top() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-8 py-4 md:py-6">
      <a href="#work" className="sr-only focus:not-sr-only">Go to the work</a>
      <p className="font-bold">{config.author}</p>
      <nav aria-label="Page" className="-mx-1.5 flex flex-wrap text-[0.95rem] md:-mx-3 md:text-base">
        {[["Work", "#work"], ["Skills", "#skills"], ["Experience", "#experience"], ["Contact", "#contact"]].map(([name, href]) => (
          <a key={href} href={href} className="px-1.5 py-2.5 underline-offset-4 hover:underline md:px-3">{name}</a>
        ))}
      </nav>
    </header>
  );
}

function Intro() {
  return (
    <section className="grid items-end gap-x-14 gap-y-6 pb-12 pt-6 md:grid-cols-[1.35fr_1fr] md:pt-4">
      <h1 className="text-[clamp(2.35rem,4.5vw,4.1rem)]">{config.author}, {ROLE}</h1>
      <div>
        <p className="max-w-[40ch] text-lg md:text-xl">{INTRO}</p>
        <p className="mt-5 flex flex-wrap gap-2.5">
          <Link href="/resume" className="v7-button">View resume</Link>
          <a href={`mailto:${config.email}`} className="v7-button plain">Email me</a>
        </p>
      </div>
    </section>
  );
}

const PACE = 1900;

function Work({ project, scene, shape, first }: { project: Project; scene: Scene; shape: Shape; first: boolean }) {
  const { title, summary, problem, part, result, live, github, id } = project;
  const place = useRef<HTMLElement>(null);
  const chosen = useRef(false);
  const [near, setNear] = useState(false);
  const [real, setReal] = useState(false);
  const [step, setStep] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const last = (scene.steps?.length ?? 0) - 1;

  // The drawing turns into the real product one time, soon after you see it. After that the button decides.
  useEffect(() => {
    const element = place.current?.firstElementChild;
    if (!element) return;
    let timer: ReturnType<typeof setTimeout>;
    const load = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setNear(true); load.disconnect(); } }, { rootMargin: "60% 0px" });
    const seen = new IntersectionObserver(([entry]) => {
      clearTimeout(timer);
      if (entry.isIntersecting) timer = setTimeout(() => { if (!chosen.current) setReal(true); seen.disconnect(); }, first ? 1800 : 1100);
    }, { threshold: 0.55 });
    load.observe(element);
    seen.observe(element);
    return () => { clearTimeout(timer); load.disconnect(); seen.disconnect(); };
  }, [first]);

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => (step < last ? setStep(step + 1) : setPlaying(false)), PACE);
    return () => clearTimeout(timer);
  }, [playing, step, last]);

  const play = () => {
    setStep(0);
    setPlaying(true);
    // Bring the drawing into view, so you can see the parts working.
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    place.current?.firstElementChild?.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
  };
  const pick = (index: number) => { setPlaying(false); setStep(index); };
  const row = shape === "full";
  const side = shape === "side" || shape === "flip";

  return (
    <article ref={place} data-real={real} className={cn("v7-work grid content-start gap-y-8", shape !== "half" && "md:col-span-2", side && "items-center gap-x-14", shape === "side" && "lg:grid-cols-[1.9fr_1fr]", shape === "flip" && "lg:grid-cols-[1fr_1.6fr]")}>
      <div className={cn(shape === "flip" && "lg:order-2")}>
        <div role="img" aria-label={`Drawing of ${title}: ${Object.values(scene.parts).map(({ label }) => label).join(", ")}.`}>
          <Drawings id={id} scene={scene} real={near} step={step} />
        </div>
        {scene.steps && step >= 0 && <p className="v7-now md:hidden"><b>{step + 1}</b> {scene.steps[step].text}</p>}
      </div>
      <div className={cn("grid content-start gap-y-7", row && "gap-x-14 md:grid-cols-[1fr_1.35fr]")}>
        <div>
          <h3 className={side || row ? "text-[clamp(2.1rem,3.6vw,3.2rem)]" : "text-[clamp(2.1rem,2.8vw,2.6rem)]"}>{title}</h3>
          <p className="mt-3 max-w-[36ch] text-lg md:text-xl">{summary}</p>
          <p className="mt-5 flex flex-wrap gap-2.5">
            {scene.action && <button type="button" className="v7-button" onClick={play}>{scene.action}</button>}
            <button type="button" className="v7-button plain" onClick={() => { chosen.current = true; setReal(!real); }}>{real ? "Show the drawing" : "Show the real screen"}</button>
            {live && <a className="v7-button plain" href={live} target="_blank" rel="noopener">Open {title}</a>}
            {github && <a className="v7-button plain" href={github} target="_blank" rel="noopener">Read the code</a>}
          </p>
        </div>
        <div className="grid content-start gap-y-7">
          {scene.steps && <Steps steps={scene.steps} step={step} pick={pick} />}
          <dl className={cn("grid max-w-[62ch] gap-x-8 gap-y-4", row && "lg:max-w-none lg:grid-cols-2")}>
            <Fact name="The problem">{problem}</Fact>
            <Fact name="My part">{part}</Fact>
            <Fact name="The result">{result}</Fact>
            <Fact name="Built with">{builtWith(project)}</Fact>
          </dl>
        </div>
      </div>
    </article>
  );
}

function Steps({ steps, step, pick }: { steps: Step[]; step: number; pick: (index: number) => void }) {
  return (
    <ol className="-mx-3 grid">
      {steps.map(({ text }, index) => (
        <li key={text}>
          <button type="button" className="v7-step" aria-current={index === step ? "step" : undefined} onClick={() => pick(index)}>
            <span className="font-bold">{index + 1}</span><span>{text}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}

const Fact = ({ name, children }: { name: string; children: React.ReactNode }) => <div><dt className="font-bold">{name}</dt><dd>{children}</dd></div>;

const HEADING = "text-[clamp(2.3rem,4.5vw,4.1rem)]";

function Skills() {
  return (
    <section id="skills" className="scroll-mt-8 pt-32 md:pt-52">
      <h2 className={HEADING}>Skills</h2>
      <div className="mt-10 grid gap-x-14 gap-y-12 md:mt-14 md:grid-cols-2 lg:grid-cols-4">
        {(Object.keys(LAYERS) as Layer[]).map((layer) => (
          <div key={layer} className={cn(layer === "backend" && "md:order-first md:col-span-2 lg:order-none")}>
            <h3 className="text-2xl">{LAYERS[layer].label}</h3>
            <dl className={cn("mt-5 grid gap-x-14 gap-y-4", layer === "backend" && "sm:grid-cols-2")}>
              {Object.values(SKILLS).filter((skill) => skill.layer === layer).map(({ label, shortDescription }) => (
                <div key={label}><dt className="font-bold">{label}</dt><dd className="text-[0.95rem] leading-snug">{shortDescription}</dd></div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </section>
  );
}

function Experience() {
  return (
    <section id="experience" className="scroll-mt-8 py-32 md:py-52">
      <h2 className={HEADING}>Experience</h2>
      <ol className="mt-10 grid gap-y-14 md:mt-14">
        {EXPERIENCE.map(({ id, periods, title, company, description }) => (
          <Job key={id} when={periods.map(({ start, end }) => `${start} to ${end.toLowerCase()}`).join(", ")} title={title} place={company}>
            <ul className="mt-4 grid max-w-[60ch] list-disc gap-1.5 pl-5">{description.map((text) => <li key={text}>{text}</li>)}</ul>
          </Job>
        ))}
        {EDUCATION.map(({ title, place, period }) => <Job key={title} when={period} title={title} place={place} />)}
      </ol>
    </section>
  );
}

function Job({ when, title, place, children }: { when: string; title: string; place: string; children?: React.ReactNode }) {
  return (
    <li className="grid gap-x-14 gap-y-1 md:grid-cols-[1fr_3fr]">
      <p className="text-lg md:pt-1 md:text-xl">{when}</p>
      <div><h3 className="text-[clamp(1.5rem,2.3vw,2rem)]">{title}</h3><p className="mt-1">{place}</p>{children}</div>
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
      <div className="mx-auto max-w-[88rem] px-5 pb-28 pt-16 md:px-10 md:pt-24">
        <h2 className={HEADING}>Tell me about the job.</h2>
        <a href={`mailto:${config.email}`} className="mt-6 inline-block max-w-full break-words text-[clamp(1.5rem,3.4vw,3rem)] underline decoration-2 underline-offset-8">{config.email}</a>
        <div className="mt-10 flex flex-wrap gap-2.5">
          <button type="button" className="v7-button" onClick={copy}><span aria-live="polite">{label}</span></button>
          <Link href="/resume" className="v7-button plain">View resume</Link>
          {SOCIALS.map(({ name, href }) => <a key={name} href={href} target="_blank" rel="noopener" className="v7-button plain">{name}</a>)}
        </div>
        <p className="mt-16 text-base">
          {config.author}, {config.location}. Built on code from <a className="underline underline-offset-4" href="https://github.com/Naresh-Khatri/3d-portfolio" target="_blank" rel="noopener">3D Portfolio by Naresh Khatri</a>.
        </p>
      </div>
    </footer>
  );
}

"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { Plus } from "lucide-react";
import { config } from "@/data/config";
import { EDUCATION, EXPERIENCE, LAYERS, SKILLS, type Layer } from "@/data/constants";
import projects, { builtWith, type Project } from "@/data/projects";
import { usePerfProfile } from "@/hooks/use-perf-profile";
import { useFitName } from "@/lib/use-fit-name";
import { cn } from "@/lib/utils";
import Reveal, { Words } from "../motion/reveal";
import SmoothScroll from "../smooth-scroll";
import { SOCIALS } from "../social/social-media-icons";
import { HERO, setScene, useCover, useScene, useZone, type Scene } from "./stage";

const V2Scene = dynamic(() => import("./scene"), { ssr: false });

const NAME_HEIGHT = { wide: 0.62, phone: 0.27 };
const TINTS: Record<string, string> = {
  gearloop: "#98e2ca", eventify: "#cdbdff", camera: "#9fc8ff",
};
const featured = projects.filter((project) => project.flow);
const more = projects.filter((project) => !project.flow);
const LINKS = [["Projects", "#projects"], ["Skills", "#skills"], ["Experience", "#experience"], ["Resume", "/resume"], ["Contact", "#contact"]];

export default function V2Page({ className }: { className: string }) {
  const { disable3D, ready } = usePerfProfile();
  const [failed, setFailed] = useState(false);
  const onFail = useCallback(() => setFailed(true), []);
  const flat = failed || (ready && disable3D);
  return (
    <SmoothScroll>
      <div className={cn("v2 relative", className)}>
        <Reveal />
        <Tint />
        <Name />
        {ready && !flat && <V2Scene onFail={onFail} />}
        <Top />
        <main className="relative">
          <Hero flat={flat} />
          <section id="projects" aria-label="Projects">
            {featured.map((project) => <ProjectBlock key={project.id} project={project} flat={flat} />)}
            <More flat={flat} />
          </section>
          <section id="skills" aria-label="Skills">
            {INSIDE.map((part) => <Inside key={part.title} {...part} flat={flat} />)}
          </section>
          <Experience />
          <Contact />
        </main>
      </div>
    </SmoothScroll>
  );
}

function Tint() {
  const { tint } = useScene();
  return <div aria-hidden className="v2-tint fixed inset-0" style={{ backgroundColor: tint }} />;
}

/** Drawn before the 3D, so the devices float in front of it. */
function Name() {
  const words = config.author.split(" ");
  const ref = useFitName(NAME_HEIGHT);
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 flex h-[100svh] items-end overflow-hidden px-[4vw] pb-[13svh] md:pb-6">
      <h1
        ref={ref}
        aria-label={config.author}
        className="v2-name flex w-full flex-col md:flex-row md:justify-center md:gap-[0.16em]"
        style={{ "--line": config.author.length, "--word": Math.max(...words.map((word) => word.length)) } as CSSProperties}
      >
        {words.map((word, index) => (
          <span key={index} aria-hidden className="block w-fit shrink-0 overflow-hidden pr-[0.04em] pt-[0.04em]">
            <span className="block" style={{ animationDelay: `${index * 110}ms` }}>{word}</span>
          </span>
        ))}
      </h1>
    </div>
  );
}

function Top() {
  return (
    <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-6 px-5 py-5 font-bold md:px-10">
      <Link href="/v2">{config.author}</Link>
      <nav className="flex gap-7">
        {LINKS.map(([title, href]) => (
          <Link key={title} href={href} className={cn("v2-link py-1", title !== "Resume" && title !== "Contact" && "hidden md:block")}>{title}</Link>
        ))}
      </nav>
    </header>
  );
}

function Hero({ flat }: { flat: boolean }) {
  const { ref } = useZone<HTMLElement>(HERO);
  return (
    <section ref={ref} id="top" className="relative h-[100svh] px-5 pt-20 md:px-10 md:pt-24">
      <p data-text className="v2-intro font-semibold leading-tight">
        I build mobile apps, the servers behind them, and the websites beside them.
      </p>
      {flat
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={projects[0].src} alt="" width={1450} height={1000} className="mx-auto mt-8 max-h-[42svh] w-auto rounded-2xl md:-mt-20" />
        : <p className="absolute right-10 top-24 hidden max-w-[16ch] text-right font-semibold leading-tight md:block">Drag the objects to turn them.</p>}
    </section>
  );
}

/**
 * One full screen of text. On wide screens the text is on the left and the 3D on the right.
 * On phones the 3D has the top half and the text slides over it on a solid card.
 */
function Block({ scene, tint, flat, children }: { scene: Partial<Scene>; tint: string; flat: boolean; children: ReactNode }) {
  const { ref } = useZone<HTMLElement>(scene);
  return (
    <article ref={ref} className={cn("relative lg:flex lg:items-center lg:px-10 lg:py-24", flat ? "pt-10 lg:min-h-screen" : "pt-[52svh] lg:min-h-[135vh]")}>
      <div data-text style={{ "--card": tint } as CSSProperties} className="rounded-t-[2rem] bg-[var(--card)] px-5 pb-16 pt-8 lg:w-[46%] lg:rounded-none lg:bg-transparent lg:p-0">
        {children}
      </div>
    </article>
  );
}

/** The result comes first and is the strongest. The rest explains it. */
function Facts({ project }: { project: Project }) {
  const facts = [["The problem", project.problem], ["What I built", project.part]];
  return (
    <div data-reveal>
      <p data-item className="v2-result"><span className="sr-only">The result: </span>{project.result}</p>
      <dl className="mt-7 grid gap-6 sm:grid-cols-2">
        {facts.map(([title, text]) => (
          <div key={title} data-item><dt className="font-extrabold">{title}</dt><dd className="max-w-[40ch]">{text}</dd></div>
        ))}
      </dl>
      <p data-item className="mt-6 text-base">Built with {builtWith(project)}</p>
      {(project.live || project.github) && (
        <p data-item className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
          {project.live && <a className="v2-button v2-solid" href={project.live} target="_blank" rel="noopener">Open it</a>}
          {project.github && <a className={project.live ? "v2-link py-1 font-bold" : "v2-button v2-solid"} href={project.github} target="_blank" rel="noopener">See the code</a>}
        </p>
      )}
    </div>
  );
}

function Picture({ project, beside }: { project: Project; beside?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={project.src} alt={`Screens from ${project.title}`} width={1450} height={1000} loading="lazy" className={cn("mt-8 w-full rounded-2xl", beside && "lg:absolute lg:right-10 lg:top-1/2 lg:mt-0 lg:w-[46%] lg:-translate-y-1/2")} />;
}

function ProjectBlock({ project, flat }: { project: Project; flat: boolean }) {
  const tint = TINTS[project.id] ?? HERO.tint;
  const scene = useMemo<Partial<Scene>>(() => ({ mode: "project", project: project.id, tint }), [project.id, tint]);
  return (
    <Block scene={scene} tint={tint} flat={flat}>
      <h2 data-reveal="words" className="text-[clamp(5rem,13.5vw,14rem)]"><Words text={project.title} /></h2>
      <div data-reveal><p className="mt-6 max-w-[28ch] text-2xl font-semibold leading-tight lg:text-[2rem]">{project.summary}</p></div>
      <Facts project={project} />
      {flat && <Picture project={project} beside />}
    </Block>
  );
}

/** Choosing a project here also puts it on the 3D devices. */
function More({ flat }: { flat: boolean }) {
  const [open, setOpen] = useState(more[0]?.id);
  const scene = useMemo<Partial<Scene>>(() => ({ mode: "project", project: open, tint: TINTS[open] ?? HERO.tint }), [open]);
  if (!more.length) return null;
  const choose = (id: string) => {
    setOpen(id);
    setScene({ mode: "project", project: id, tint: TINTS[id] ?? HERO.tint });
  };
  return (
    <Block scene={scene} tint={TINTS[open] ?? HERO.tint} flat={flat}>
      <h2 className="text-4xl lg:text-5xl">More work</h2>
      <ul className="mt-6 border-t-2 border-current">
        {more.map((project) => {
          const on = project.id === open;
          return (
            <li key={project.id} className="border-b-2 border-current">
              <h3>
                <button type="button" aria-expanded={on} onClick={() => choose(project.id)} className="flex w-full items-center justify-between gap-4 py-4 text-left text-[clamp(3rem,6.4vw,6.5rem)]">
                  {project.title}
                  <Plus aria-hidden className={cn("size-9 shrink-0 transition-transform duration-300", on && "rotate-45")} strokeWidth={2.5} />
                </button>
              </h3>
              <div className={cn("grid transition-[grid-template-rows] duration-500 ease-out", on ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                <div className="overflow-hidden" inert={!on}>
                  <div className="pb-8">
                    <p className="max-w-[34ch] text-xl font-semibold leading-tight">{project.summary}</p>
                    <Facts project={project} />
                    {flat && <Picture project={project} />}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </Block>
  );
}

const names = (layer: Layer) => Object.values(SKILLS).filter((skill) => skill.layer === layer);
const DATA = ["postgres", "mongodb", "redis", "sqlite"];
const INSIDE = [
  {
    scene: { mode: "screens" } as Partial<Scene>, tint: "#ffc9b3", title: "What people touch",
    text: "Apps and websites that feel quick, work on a bad connection, and make the next step clear.",
    groups: [[LAYERS.mobile.label, names("mobile")], [LAYERS.web.label, names("web")]] as const,
  },
  {
    scene: { mode: "server" } as Partial<Scene>, tint: "#b8c7e6", title: "What answers",
    text: "Servers that check every request, stay up when it gets busy, and tell me first when something breaks.",
    groups: [["Backend", names("backend").filter((skill) => !DATA.includes(skill.name))]] as const,
  },
  {
    scene: { mode: "database" } as Partial<Scene>, tint: "#ffe0a3", title: "What remembers",
    text: "Databases where an order is saved once, stays correct, and is easy to find later.",
    groups: [["Data", names("backend").filter((skill) => DATA.includes(skill.name))]] as const,
  },
];

function Inside({ scene, tint, title, text, groups, flat }: (typeof INSIDE)[number] & { flat: boolean }) {
  const full = useMemo(() => ({ ...scene, tint }), [scene, tint]);
  return (
    <Block scene={full} tint={tint} flat={flat}>
      <h2 data-reveal="words" className="text-[clamp(4.6rem,11vw,11.5rem)]"><Words text={title} /></h2>
      <div data-reveal><p className="mt-6 max-w-[34ch] text-xl font-semibold leading-tight lg:text-2xl">{text}</p></div>
      {groups.map(([label, skills]) => (
        <div key={label} className="mt-8">
          <h3 className="v2-label">{label}</h3>
          <ul data-reveal className="v2-names">
            {skills.map((skill) => <li key={skill.name}>{skill.label}</li>)}
          </ul>
        </div>
      ))}
    </Block>
  );
}

const EXPERIENCE_SCENE: Partial<Scene> = { mode: "database", tint: "#ffe0a3" };

function Experience() {
  const { ref } = useZone<HTMLElement>(EXPERIENCE_SCENE);
  useCover(ref);
  return (
    <section ref={ref} id="experience" data-text className="relative z-10 rounded-[2rem] bg-[hsl(var(--foreground))] px-5 py-20 text-white lg:rounded-[3rem] lg:px-10 lg:py-32">
      <h2 data-reveal="words" className="text-[clamp(5rem,13.5vw,14rem)]"><Words text="Experience" /></h2>
      <div data-reveal><p className="mt-8 max-w-[44ch] text-xl leading-snug text-white/85">{config.about}</p></div>
      <ol className="mt-16 lg:mt-24">
        {EXPERIENCE.map((job) => (
          <li key={job.id} data-reveal className="grid gap-5 border-t-2 border-white/25 py-10 lg:grid-cols-12 lg:gap-10">
            <p data-item className="text-xl font-bold text-[#a9c1ff] lg:col-span-4">{job.periods.map(({ start, end }) => `${start} to ${end === "Present" ? "now" : end}`).join(", ")}</p>
            <div className="lg:col-span-8">
              <h3 data-item className="text-6xl lg:text-8xl">{job.title}</h3>
              <p data-item className="mt-2 text-white/75">{job.company}</p>
              <ul className="mt-5 grid max-w-[60ch] gap-2 text-xl leading-snug">{job.description.map((point) => <li key={point} data-item>{point}</li>)}</ul>
              <p className="mt-5 text-white/75">{job.skills.map((name) => SKILLS[name].label).join(", ")}</p>
            </div>
          </li>
        ))}
        {EDUCATION.map(({ title, place, period }) => (
          <li key={title} className="grid gap-2 border-y-2 border-white/25 py-8 lg:grid-cols-12 lg:gap-10">
            <p className="font-bold lg:col-span-4">{period}</p>
            <p className="lg:col-span-8"><strong>{title}</strong>, {place}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

const CONTACT: Partial<Scene> = { mode: "contact", tint: "#ff8b66" };

function Contact() {
  const { ref } = useZone<HTMLElement>(CONTACT);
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
    <section ref={ref} id="contact" className="relative flex min-h-[100svh] flex-col justify-end px-5 pb-20 pt-[50svh] lg:pt-[56svh] md:px-10">
      <div data-text className="w-full">
        <h2 data-reveal="words" className="text-[clamp(5.5rem,17vw,20rem)]"><Words text="Hire me" /></h2>
        <div className="mt-5 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <a href={`mailto:${config.email}`} className="v2-link w-fit max-w-full break-words text-2xl font-bold md:text-4xl">{config.email}</a>
          <div className="flex flex-wrap gap-3">
            <button type="button" className="v2-button v2-solid" onClick={copy}>{label}</button>
            <Link href="/resume" className="v2-button">View resume</Link>
            {SOCIALS.map(({ name, href }) => <a key={name} href={href} target="_blank" rel="noopener" className="v2-button">{name}</a>)}
          </div>
        </div>
        <p className="mt-10 text-base">
          {config.author}. Built on code from <a className="underline underline-offset-4" href="https://github.com/Naresh-Khatri/3d-portfolio" target="_blank" rel="noopener">3D Portfolio by Naresh Khatri</a>.
        </p>
      </div>
    </section>
  );
}

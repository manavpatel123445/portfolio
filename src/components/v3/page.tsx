"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useRef, useState, type ReactNode } from "react";
import { config } from "@/data/config";
import { EDUCATION, EXPERIENCE, LAYERS, SKILLS, type Layer } from "@/data/constants";
import projects, { builtWith, type Project } from "@/data/projects";
import { usePerfProfile } from "@/hooks/use-perf-profile";
import { useFitName } from "@/lib/use-fit-name";
import { cn } from "@/lib/utils";
import Reveal, { Words } from "../motion/reveal";
import SmoothScroll from "../smooth-scroll";
import { SOCIALS } from "../social/social-media-icons";
import { useRide } from "./ride";

const V3World = dynamic(() => import("./world"), { ssr: false });

const NAME_HEIGHT = { wide: 0.5, phone: 0.24 };
const LINKS = [["Projects", "#projects"], ["Skills", "#skills"], ["Experience", "#experience"], ["Resume", "/resume"], ["Contact", "#contact"]];

export default function V3Page({ className, family }: { className: string; family: string }) {
  const root = useRef<HTMLDivElement>(null);
  const { disable3D, ready } = usePerfProfile();
  const [failed, setFailed] = useState(false);
  const onFail = useCallback(() => setFailed(true), []);
  const flat = failed || (ready && disable3D);
  useRide(root);
  return (
    <SmoothScroll>
      <div ref={root} className={cn("v3 relative", className)}>
        <Reveal />
        <div aria-hidden className="v3-ground fixed inset-0" />
        {ready && !flat && <V3World family={family} onFail={onFail} />}
        <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-6 px-5 py-5 font-extrabold md:px-10">
          <Link href="/v3" className="v3-link">{config.author}</Link>
          <nav className="flex gap-7">
            {LINKS.map(([title, href]) => (
              <Link key={title} href={href} className={cn("v3-link py-1", title !== "Resume" && title !== "Contact" && "hidden md:block")}>{title}</Link>
            ))}
          </nav>
        </header>
        <main className="relative">
          {/* A new start when the 3D is not there, so the name is measured again. */}
          <Hero key={String(flat)} flat={flat} />
          <div id="projects">{projects.map((project) => <ProjectSign key={project.id} project={project} flat={flat} />)}</div>
          <Skills flat={flat} />
          <Experience flat={flat} />
          <Contact flat={flat} />
        </main>
      </div>
    </SmoothScroll>
  );
}

function Hero({ flat }: { flat: boolean }) {
  const name = useFitName(NAME_HEIGHT);
  return (
    <section data-stop className="relative flex h-[100svh] flex-col px-5 pt-20 md:px-10 lg:justify-end lg:pb-24 lg:pt-0">
      {/* With 3D on, the name is part of the town. */}
      <h1 ref={name} aria-label={config.author} className={flat ? "order-1 mt-auto flex w-full flex-col whitespace-nowrap pb-24 text-[12vw] text-white md:flex-row md:gap-[0.2em] lg:order-none lg:mt-0 lg:pb-10" : "sr-only"}>
        {config.author.split(" ").map((word, i) => <span key={i} className="w-fit">{word}</span>)}
      </h1>
      <div className="v3-hello">
        <p>I build mobile apps, the servers behind them, and the websites beside them.</p>
        {!flat && <p>Scroll to drive through my work.</p>}
      </div>
    </section>
  );
}

/** One stop on the road. Wide screens have the sign on the left; phones have it under the town. */
function Stop({ id, flat, children }: { id?: string; flat: boolean; children: ReactNode }) {
  return (
    <section data-stop id={id} className={cn("relative px-3 pb-24 lg:flex lg:min-h-[120vh] lg:items-center lg:px-10 lg:py-28", flat ? "pt-6" : "pt-[54svh]")}>
      <div className="isolate w-full lg:w-[44%]">{children}</div>
    </section>
  );
}

function ProjectSign({ project, flat }: { project: Project; flat: boolean }) {
  const facts = [["The problem", project.problem], ["What I built", project.part]];
  return (
    <Stop flat={flat}>
      <article className="v3-sign v3-posts">
        <h2 data-reveal="words" className="text-[clamp(3.6rem,8vw,8.6rem)]"><Words text={project.title} /></h2>
        <div data-reveal>
          <p data-item className="mt-4 max-w-[28ch] text-2xl font-extrabold leading-tight">{project.summary}</p>
          <p data-item className="v3-result"><span className="sr-only">The result: </span>{project.result}</p>
          <dl className="mt-6 grid gap-5 sm:grid-cols-2">
            {facts.map(([title, text]) => <div key={title} data-item><dt className="font-extrabold">{title}</dt><dd className="max-w-[40ch]">{text}</dd></div>)}
          </dl>
          <p data-item className="mt-5 text-base">Built with {builtWith(project)}</p>
          {(project.live || project.github) && (
            <p data-item className="mt-7 flex flex-wrap gap-3">
              {project.live && <a className="v3-button" href={project.live} target="_blank" rel="noopener">Open it</a>}
              {project.github && <a className="v3-button" href={project.github} target="_blank" rel="noopener">See the code</a>}
            </p>
          )}
        </div>
      </article>
      {flat && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={project.src} alt={`Screens from ${project.title}`} width={1450} height={1000} loading="lazy" className="mt-4 w-full rounded-2xl lg:absolute lg:right-10 lg:top-1/2 lg:mt-0 lg:w-[48%] lg:-translate-y-1/2" />
      )}
    </Stop>
  );
}

function Skills({ flat }: { flat: boolean }) {
  return (
    <Stop id="skills" flat={flat}>
      <div className="v3-sign v3-white v3-posts">
        <h2 data-reveal="words" className="text-[clamp(3.1rem,6.3vw,6.6rem)]"><Words text="What I work with" /></h2>
        <dl data-reveal className="mt-8 grid gap-7">
          {(Object.keys(LAYERS) as Layer[]).map((layer) => (
            <div key={layer} className="grid grid-cols-[1.1rem_1fr] gap-x-4">
              <span aria-hidden className="row-span-2 rounded-[4px]" style={{ background: LAYERS[layer].color }} />
              <dt className="font-bold leading-tight">{LAYERS[layer].label}</dt>
              <dd className="mt-1 text-[1.45rem] font-black leading-[1.15] tracking-tight">{Object.values(SKILLS).filter((skill) => skill.layer === layer).map((skill) => skill.label).join(", ")}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Stop>
  );
}

function Experience({ flat }: { flat: boolean }) {
  return (
    <Stop id="experience" flat={flat}>
      <div className="v3-sign v3-white">
        <h2 data-reveal="words" className="text-[clamp(3.1rem,6.3vw,6.6rem)]"><Words text="Experience" /></h2>
        <p className="mt-5 max-w-[46ch] leading-snug">{config.about}</p>
      </div>
      <ol className="mt-12 grid gap-12">
        {EXPERIENCE.map((job) => (
          <li key={job.id} data-reveal>
            <p className="v3-plate">{job.periods.map(({ start, end }) => `${start} to ${end === "Present" ? "now" : end}`).join(", ")}</p>
            <div className="v3-sign">
              <h3 className="text-4xl lg:text-5xl">{job.title}</h3>
              <p className="mt-2 font-semibold">{job.company}</p>
              <ul className="mt-5 grid gap-2">{job.description.map((point) => <li key={point}>{point}</li>)}</ul>
              <p className="mt-5"><span className="font-extrabold">Used</span> {job.skills.map((name) => SKILLS[name].label).join(", ")}</p>
            </div>
          </li>
        ))}
        {EDUCATION.map(({ title, place, period }) => (
          <li key={title}>
            <p className="v3-plate">{period}</p>
            <div className="v3-sign"><h3 className="text-3xl">{title}</h3><p className="mt-2 font-semibold">{place}</p></div>
          </li>
        ))}
      </ol>
    </Stop>
  );
}

function Contact({ flat }: { flat: boolean }) {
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
    <section data-stop id="contact" className="relative flex min-h-[100svh] flex-col justify-end px-5 pb-20 text-white md:px-10">
      <h2 className={flat ? "mb-6 text-[clamp(5rem,17vw,19rem)]" : "sr-only"}>Hire me</h2>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <a href={`mailto:${config.email}`} className="v3-link w-fit max-w-full break-words text-[clamp(1.15rem,5.6vw,1.9rem)] font-black tracking-tight md:text-5xl">{config.email}</a>
        <div className="flex flex-wrap gap-3">
          <button type="button" className="v3-button" onClick={copy}>{label}</button>
          <Link href="/resume" className="v3-button">View resume</Link>
          {SOCIALS.map(({ name, href }) => <a key={name} href={href} target="_blank" rel="noopener" className="v3-button">{name}</a>)}
        </div>
      </div>
      <p className="mt-6 text-base">
        {config.author}. Built on code from <a className="underline underline-offset-4" href="https://github.com/Naresh-Khatri/3d-portfolio" target="_blank" rel="noopener">3D Portfolio by Naresh Khatri</a>.
      </p>
    </section>
  );
}

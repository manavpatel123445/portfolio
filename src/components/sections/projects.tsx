"use client";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { motion, useInView, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowUpRight, Play } from "lucide-react";
import { LAYERS, SKILLS } from "@/data/constants";
import projects, { type Project } from "@/data/projects";
import { usePerfProfile } from "@/hooks/use-perf-profile";
import { useSceneStatus } from "@/lib/scene-health";
import { setStage, useStage, type Stage } from "@/lib/stage";
import { cn } from "@/lib/utils";
import ProjectDialog from "../project-dialog";
import { Button } from "../ui/button";

const STEP_MS = 1500;
// Projects with a `flow` get a full screen. The rest are listed under "More work".
const featured = projects.filter((project) => project.flow);
const more = projects.filter((project) => !project.flow);

export default function ProjectsSection() {
  return (
    <section id="projects" aria-label="Projects">
      {featured.map((project, index) => (
        <ProjectScene key={project.id} project={project} side={index % 2 ? "right" : "left"} />
      ))}
      {more.length > 0 && <MoreWork />}
    </section>
  );
}

function ProjectScene({ project, side }: { project: Project; side: "left" | "right" }) {
  const scene = useMemo<Partial<Stage>>(() => ({
    section: "projects", side, color: project.color,
    raised: [...new Set([...project.stack, ...project.flow!.steps.map((step) => step.key)])],
  }), [project, side]);
  const { ref, live } = useStage<HTMLElement>(scene);
  const { reducedMotion, disable3D, ready } = usePerfProfile();
  const noKeyboard = useSceneStatus() === "failed" || (ready && disable3D);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const turn = side === "left" ? -1 : 1;
  const rotateY = useTransform(scrollYProgress, [0.1, 0.5, 0.9], [turn * 22, turn * 5, turn * -10]);
  const y = useTransform(scrollYProgress, [0, 1], [90, -90]);

  return (
    <article ref={ref} className="relative mx-auto max-w-[1600px] lg:grid lg:min-h-[165vh] lg:grid-cols-12 lg:gap-10 lg:px-10">
      <div className={cn("lg:col-span-5 lg:row-start-1", side === "right" ? "lg:col-start-8" : "lg:col-start-1")}>
        <div className="flex h-[100svh] flex-col justify-between px-5 pb-16 pt-20 lg:sticky lg:top-0 lg:px-0 lg:pb-[4.75rem]">
          <div data-band="top">
            <h2 data-item className="text-[clamp(2.9rem,min(5.8vw,11svh),6.4rem)] font-extrabold leading-[0.92]">{project.title}</h2>
            <p data-item className="mt-3 text-base text-white/80">{project.category}</p>
          </div>
          {noKeyboard && <FlatKeys project={project} />}
          <Flow project={project} live={live} />
        </div>
      </div>

      <div className={cn(
        "relative z-10 rounded-t-3xl bg-background px-5 py-12",
        "lg:col-span-7 lg:row-start-1 lg:flex lg:flex-col lg:justify-center lg:rounded-none lg:bg-transparent lg:px-0 lg:py-28",
        side === "right" ? "lg:col-start-1" : "lg:col-start-6"
      )}>
        <div style={{ perspective: 1600 }}>
          <motion.div style={reducedMotion ? undefined : { rotateY, y }}>
            <ProjectDialog project={project}>
              <button type="button" className="group block w-full overflow-hidden rounded-xl text-left shadow-[0_50px_120px_-30px_rgba(0,0,0,0.85)] lg:rounded-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={project.src} alt={`Screens from ${project.title}. Open the full story.`} width={1440} height={1000} loading="lazy" className="w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
              </button>
            </ProjectDialog>
          </motion.div>
        </div>
        <div data-reveal className="mt-10 lg:mt-14">
          <p data-item className="max-w-[24ch] font-display text-[1.75rem] font-bold leading-[1.12] tracking-tight lg:text-[2.6rem]">{project.summary}</p>
          <div className="mt-6 grid gap-6 text-white/80 sm:grid-cols-2">
            <p data-item className="max-w-[44ch]"><strong className="block text-white">The problem</strong>{project.problem}</p>
            <p data-item className="max-w-[44ch]"><strong className="block text-white">What I built</strong>{project.part}</p>
          </div>
          <div data-item className="mt-8 flex flex-wrap gap-3">
            <ProjectDialog project={project}><Button size="lg">Read the full story</Button></ProjectDialog>
            {project.live && <Button size="lg" variant="outline" asChild><a href={project.live} target="_blank" rel="noopener">Open it</a></Button>}
            {project.github && <Button size="lg" variant="outline" asChild><a href={project.github} target="_blank" rel="noopener">See the code</a></Button>}
          </div>
        </div>
      </div>
    </article>
  );
}

/** Sends one request through the keyboard: each step lights the key that does the work. */
function Flow({ project, live }: { project: Project; live: boolean }) {
  const { action, steps } = project.flow!;
  const [step, setStep] = useState(-1);
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { amount: 0.6 });
  const { reducedMotion } = usePerfProfile();
  const played = useRef(false);
  const running = step >= 0;

  useEffect(() => {
    if (!live || !seen || played.current || reducedMotion) return;
    const timer = setTimeout(() => { played.current = true; setStep(0); }, 1300);
    return () => clearTimeout(timer);
  }, [live, seen, reducedMotion]);

  useEffect(() => {
    if (!running) return;
    if (!live) { setStep(-1); return; }
    setStage({ active: steps[step].key });
    const timer = setTimeout(() => {
      if (step + 1 < steps.length) { setStep(step + 1); return; }
      setStage({ active: null });
      setStep(-1);
    }, STEP_MS);
    return () => clearTimeout(timer);
  }, [step, running, live, steps]);

  return (
    <div ref={ref} data-band="bottom">
      <Button data-item variant="outline" className="mb-4 gap-2 border-white/25 bg-black/30" onClick={() => setStep(0)}>
        <Play size={15} fill="currentColor" />{action}
      </Button>
      <ol className="grid gap-1.5">
        {steps.map(({ key, text }, index) => {
          const skill = SKILLS[key];
          const on = step === index;
          return (
            <li
              key={index}
              data-item
              aria-current={on ? "step" : undefined}
              style={{ "--key": LAYERS[skill.layer].color } as CSSProperties}
              className={cn(
                "flex items-baseline gap-3 text-[0.95rem] leading-snug transition-[transform,color] duration-300 lg:text-[1.05rem]",
                running && !on && "text-white/60",
                on && "translate-x-3 text-white"
              )}
            >
              <span className={cn("size-2.5 shrink-0 rounded-[3px] bg-[var(--key)] transition-shadow duration-300", on && "shadow-[0_0_0_4px_rgba(255,255,255,0.25)]")} />
              <span><strong>{skill.label}</strong> <span className={on || !running ? "text-white/90" : undefined}>{text}</span></span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** Shown when the 3D keyboard is off (reduced motion, data saver, no WebGL). */
function FlatKeys({ project }: { project: Project }) {
  return (
    <ul className="flex flex-wrap gap-2.5" aria-label="Built with">
      {project.stack.map((name) => (
        <li key={name} title={SKILLS[name].label} style={{ background: LAYERS[SKILLS[name].layer].color }} className="grid size-16 place-items-center rounded-xl shadow-[inset_0_-7px_0_rgba(0,0,0,0.3)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={SKILLS[name].icon} alt={SKILLS[name].label} className="size-8 object-contain" />
        </li>
      ))}
    </ul>
  );
}

const MORE_STAGE: Partial<Stage> = { section: "skills" };

function MoreWork() {
  const { ref } = useStage<HTMLDivElement>(MORE_STAGE);
  const [shown, setShown] = useState<Project | null>(null);
  const x = useSpring(useMotionValue(0), { stiffness: 260, damping: 30 });
  const y = useSpring(useMotionValue(0), { stiffness: 260, damping: 30 });

  return (
    <div
      ref={ref}
      className="pointer-events-auto relative z-10 bg-background px-5 py-24 lg:px-10 lg:py-36"
      onPointerMove={(event) => { x.set(event.clientX); y.set(event.clientY); }}
      onPointerLeave={() => setShown(null)}
    >
      <div className="mx-auto max-w-[1520px]">
        <h2 className="mb-10 text-xl font-semibold text-muted-foreground">More work</h2>
        <ul className="border-t border-border">
          {more.map((project) => (
            <li key={project.id} className="border-b border-border">
              <ProjectDialog project={project}>
                <button
                  type="button"
                  onPointerEnter={(event) => { if (event.pointerType === "mouse") setShown(project); }}
                  className="group flex w-full items-center gap-5 py-6 text-left lg:py-9"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-[clamp(1.9rem,6vw,5.5rem)] font-extrabold leading-none tracking-tight transition-transform duration-500 ease-out group-hover:translate-x-4">{project.title}</span>
                    <span className="mt-3 block text-muted-foreground">{project.summary}</span>
                  </span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={project.src} alt="" loading="lazy" className="w-24 rounded-md lg:hidden" />
                  <ArrowUpRight className="hidden size-12 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground lg:block" />
                </button>
              </ProjectDialog>
            </li>
          ))}
        </ul>
      </div>
      <motion.div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-20 hidden w-[26rem] overflow-hidden rounded-xl shadow-2xl lg:block"
        style={{ x, y, translateX: "-50%", translateY: "-50%" }}
        animate={{ opacity: shown ? 1 : 0, scale: shown ? 1 : 0.85 }}
        transition={{ duration: 0.25 }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {shown && <img src={shown.src} alt="" className="w-full" />}
      </motion.div>
    </div>
  );
}

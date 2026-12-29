"use client";
import Link from "next/link";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { FileText } from "lucide-react";
import { config } from "@/data/config";
import { LAYERS, type Layer } from "@/data/constants";
import { usePerfProfile } from "@/hooks/use-perf-profile";
import { BASE_STAGE, layerKeys, setStage, useStage } from "@/lib/stage";
import { useFitName } from "@/lib/use-fit-name";
import { cn } from "@/lib/utils";
import { SOCIALS } from "../social/social-media-icons";
import { Button } from "../ui/button";

// The most screen height one line of the name may take.
const NAME_HEIGHT = { wide: 0.42, phone: 0.2 };

/** The name is drawn before the 3D canvas, so the keyboard stands in front of it. */
export function HeroName() {
  const words = config.author.split(" ");
  const longest = Math.max(...words.map((word) => word.length));
  const ref = useFitName(NAME_HEIGHT);
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 overflow-hidden px-[4vw] pt-24 lg:pt-20">
      <h1
        ref={ref}
        aria-label={config.author}
        className="hero-name flex flex-col font-extrabold md:flex-row md:justify-center md:gap-[0.14em]"
        style={{ "--line": config.author.length, "--word": longest } as CSSProperties}
      >
        {words.map((word, index) => (
          <span key={index} aria-hidden className="block w-fit shrink-0 overflow-hidden pb-[0.06em] pr-[0.06em]">
            <span className="hero-word block" style={{ animationDelay: `${index * 110}ms` }}>{word}</span>
          </span>
        ))}
      </h1>
    </div>
  );
}

const PARTS: { layer: Layer; text: string }[] = [
  { layer: "mobile", text: "app" },
  { layer: "backend", text: "server" },
  { layer: "web", text: "website" },
];

export default function HeroSection() {
  const { reducedMotion } = usePerfProfile();
  const { ref, live } = useStage<HTMLElement>(BASE_STAGE);
  const [turn, setTurn] = useState(-1);
  const [held, setHeld] = useState<Layer | null>(null);
  const current = held ?? (turn < 0 ? null : PARTS[turn % PARTS.length].layer);

  useEffect(() => {
    if (!live || held || reducedMotion) return;
    // Wait until the keys have dropped in, then show app, server, website in turn.
    const timer = setTimeout(() => setTurn((value) => value + 1), turn < 0 ? 4200 : 2600);
    return () => clearTimeout(timer);
  }, [live, held, turn, reducedMotion]);

  const scene = useMemo(() => (current ? { raised: layerKeys[current], color: LAYERS[current].glow } : null), [current]);
  useEffect(() => {
    if (live && scene) setStage(scene);
  }, [live, scene]);

  return (
    <section id="hero" ref={ref} className="relative flex h-[100svh] flex-col justify-end px-5 pb-16 lg:px-10 lg:pb-12">
      <div data-band="bottom" className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <p data-item className="max-w-[17ch] [@media(max-height:480px)]:max-w-none [@media(max-height:480px)]:text-xl font-display text-[1.7rem] font-semibold leading-[1.15] tracking-tight lg:text-[2.6rem]">
          I build the{" "}
          {PARTS.map(({ layer, text }, index) => (
            <span key={layer}>
              <button
                type="button"
                onPointerEnter={() => setHeld(layer)}
                onPointerLeave={() => setHeld(null)}
                onFocus={() => setHeld(layer)}
                onBlur={() => setHeld(null)}
                style={{ "--part": LAYERS[layer].color } as CSSProperties}
                className={cn("hero-part rounded-md px-1.5", current === layer && "hero-part-on")}
              >
                {text}
              </button>
              {index === 0 ? ", the " : index === 1 ? " and the " : "."}
            </span>
          ))}
        </p>
        <div data-item className="flex flex-wrap items-center gap-3">
          <Button size="lg" asChild>
            <Link href="/resume" className="gap-2"><FileText size={18} />View resume</Link>
          </Button>
          <Button size="lg" variant="outline" asChild><Link href="#contact">Contact me</Link></Button>
          {SOCIALS.map(({ name, href, Icon }) => (
            <Button key={name} size="lg" variant="outline" asChild>
              <a href={href} target="_blank" rel="noopener" aria-label={name}><Icon size={20} /></a>
            </Button>
          ))}
        </div>
      </div>
    </section>
  );
}

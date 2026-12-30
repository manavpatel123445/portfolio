import type { Metadata } from "next";
import Reveal from "@/components/motion/reveal";
import SmoothScroll from "@/components/smooth-scroll";
import AnimatedBackground from "@/components/animated-background";
import { StageLight, StageZone } from "@/components/stage-zone";
import HeroSection, { HeroName } from "@/components/sections/hero";
import ProjectsSection from "@/components/sections/projects";
import SkillsSection from "@/components/sections/skills";
import ExperienceSection from "@/components/sections/experience";
import ContactSection from "@/components/sections/contact";

// Search engines should list only one design.
export const metadata: Metadata = { robots: { index: false, follow: true } };

export default function MainPage() {
  return (
    <SmoothScroll>
      <Reveal />
      <StageLight />
      <HeroName />
      <AnimatedBackground />
      <main className="canvas-overlay-mode relative">
        <HeroSection />
        <ProjectsSection />
        <StageZone stage={{ section: "skills" }}><SkillsSection /></StageZone>
        <StageZone stage={{ section: "skills" }}><ExperienceSection /></StageZone>
        <StageZone stage={{ section: "contact", side: "right" }}><ContactSection /></StageZone>
      </main>
    </SmoothScroll>
  );
}

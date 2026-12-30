import type { Metadata } from "next";
import { config } from "@/data/config";
import { EDUCATION, EXPERIENCE, LAYERS, SKILLS, type Layer } from "@/data/constants";
import projects from "@/data/projects";
import ResumeView from "./resume-view";

// It still has sample jobs. Remove `robots` when they are real.
export const metadata: Metadata = { title: `Resume | ${config.author}`, description: config.about, robots: { index: false, follow: true } };

export default function ResumePage() {
  return (
    <ResumeView
      back="/v1"
      about={config.about}
      skills={(Object.keys(LAYERS) as Layer[]).map((layer) => ({
        title: LAYERS[layer].label,
        text: Object.values(SKILLS).filter((skill) => skill.layer === layer).map((skill) => skill.label).join(", "),
      }))}
      jobs={EXPERIENCE.map((job) => ({
        title: job.title, company: job.company, points: job.description,
        period: job.periods.map((p) => `${p.start} to ${p.end.toLowerCase()}`).join(", "),
      }))}
      projectsTitle="Projects"
      projects={projects.slice(0, 4).map((p) => ({ title: p.title, kind: p.category, text: `${p.part} ${p.result}` }))}
      education={EDUCATION}
    />
  );
}

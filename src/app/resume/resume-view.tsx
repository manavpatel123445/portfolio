"use client";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { config } from "@/data/config";

const Heading = ({ children }: { children: React.ReactNode }) => (
  <h2 className="mb-2 mt-7 border-b-2 border-neutral-900 pb-1 text-lg font-bold">{children}</h2>
);

export type Resume = {
  /** The portfolio this resume belongs to. */
  back: string;
  title?: string;
  about: string;
  skills: { title: string; text: string }[];
  jobs: { title: string; company: string; period: string; points: string[] }[];
  projectsTitle: string;
  projects: { title: string; kind: string; text: string }[];
  education: { title: string; place: string; period: string }[];
};

// Built from src/data, so the resume and the website always match.
export default function ResumeView({ back, title, about, skills, jobs, projectsTitle, projects, education }: Resume) {
  return (
    <div className="mx-auto max-w-3xl px-4 pb-20 pt-24 print:max-w-none print:p-0">
      <style>{`@media print { header, footer { display: none !important } html, body { background: #fff !important } @page { margin: 15mm } }`}</style>
      <div className="mb-4 flex items-center justify-between print:hidden">
        <Link href={back} className="inline-flex min-h-11 items-center gap-2 text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" /> Back to portfolio
        </Link>
        <Button onClick={() => window.print()}>Save as PDF</Button>
      </div>
      <article className="rounded-xl bg-white p-6 text-[15px] leading-relaxed text-neutral-900 md:p-12 print:rounded-none print:p-0 print:text-[10.5pt]">
        <h1 className="text-4xl font-extrabold">{config.author}</h1>
        {title && <p className="mt-1 text-lg font-semibold">{title}</p>}
        <p className="mt-1">{[config.email, config.location, ...Object.values(config.social)].filter(Boolean).join(" | ")}</p>
        <p className="mt-3">{about}</p>
        <Heading>Skills</Heading>
        {skills.map((skill) => <p key={skill.title}><strong>{skill.title}:</strong> {skill.text}</p>)}
        <Heading>Experience</Heading>
        {jobs.map((job) => (
          <section key={job.title + job.period} className="mb-3 break-inside-avoid">
            <div className="flex flex-wrap justify-between gap-x-4">
              <strong>{job.title}, {job.company}</strong>
              <span>{job.period}</span>
            </div>
            <ul className="list-disc pl-5">{job.points.map((point) => <li key={point}>{point}</li>)}</ul>
          </section>
        ))}
        <Heading>{projectsTitle}</Heading>
        {projects.map((project) => (
          <section key={project.title} className="mb-3 break-inside-avoid">
            <strong>{project.title}</strong> ({project.kind})
            <p>{project.text}</p>
          </section>
        ))}
        <Heading>Education</Heading>
        {education.map((e) => <p key={e.title}><strong>{e.title}</strong>, {e.place}, {e.period}</p>)}
      </article>
    </div>
  );
}

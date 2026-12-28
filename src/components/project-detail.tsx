import type { Project } from "@/data/projects";

export default function ProjectDetail({ project }: { project: Project }) {
  const parts = [
    ["The problem", project.problem],
    ["What I built", project.part],
    ["The result", project.result],
  ];
  return (
    <div className="grid gap-8">
      <p className="max-w-[60ch] text-xl leading-relaxed text-foreground">{project.summary}</p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={project.src} alt={`Screens from ${project.title}`} className="w-full rounded-xl border border-border" />
      <dl className="grid gap-6 md:grid-cols-3">
        {parts.map(([title, text]) => (
          <div key={title}>
            <dt className="mb-1 font-bold text-foreground">{title}</dt>
            <dd className="leading-relaxed text-muted-foreground">{text}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

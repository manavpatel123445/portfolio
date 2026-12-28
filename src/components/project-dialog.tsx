"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { LAYERS, SKILLS } from "@/data/constants";
import type { Project } from "@/data/projects";
import ProjectDetail from "./project-detail";
import { ResponsiveDialog, ResponsiveDialogContent, ResponsiveDialogTitle, ResponsiveDialogTrigger } from "./ui/responsive-dialog";
import { ScrollArea } from "./ui/scroll-area";

/** Opens the full story of a project. `children` is one button. */
export default function ProjectDialog({ project, children }: { project: Project; children: ReactNode }) {
  return (
    <ResponsiveDialog>
      <ResponsiveDialogTrigger asChild>{children}</ResponsiveDialogTrigger>
      <ResponsiveDialogContent className="md:!flex md:h-[88vh] md:max-w-5xl md:flex-col md:gap-0 md:overflow-hidden md:p-0">
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-border px-6 py-5 pr-14 md:px-10">
          <ResponsiveDialogTitle className="truncate font-display text-2xl font-bold tracking-tight">{project.title}</ResponsiveDialogTitle>
          <div className="flex shrink-0 items-center gap-5 text-sm">
            {project.github && <Link href={project.github} target="_blank" className="underline underline-offset-4">Code</Link>}
            {project.live && (
              <Link href={project.live} target="_blank" className="flex items-center gap-1 underline underline-offset-4">
                Open it <ArrowUpRight className="size-4" />
              </Link>
            )}
          </div>
        </div>
        <ScrollArea className="flex-1" type="always" data-lenis-prevent>
          <div className="px-6 py-8 md:px-10 md:py-10">
            <ProjectDetail project={project} />
            <ul className="mt-10 flex flex-wrap gap-2" aria-label="Built with">
              {project.stack.map((name) => (
                <li key={name} className="flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-semibold text-white" style={{ background: LAYERS[SKILLS[name].layer].glow }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={SKILLS[name].icon} alt="" className="size-4 object-contain" />
                  {SKILLS[name].label}
                </li>
              ))}
            </ul>
          </div>
        </ScrollArea>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}

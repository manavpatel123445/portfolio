import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Story from "@/components/v8/story";
import { STORIES } from "@/components/v8/work";
import { config } from "@/data/config";
import projects from "@/data/projects";

type Props = { params: Promise<{ id: string }> };
const find = async ({ params }: Props) => { const { id } = await params; return projects.find((project) => project.id === id && STORIES[id]); };

// Only the projects have a page here. Every other address is "not found".
export const dynamicParams = false;
export const generateStaticParams = () => projects.filter(({ id }) => STORIES[id]).map(({ id }) => ({ id }));

export async function generateMetadata(props: Props): Promise<Metadata> {
  const project = await find(props);
  return project ? { title: `${project.title} | ${config.author}`, description: project.summary } : {};
}

export default async function Page(props: Props) {
  const project = await find(props);
  if (!project) notFound();
  return <Story project={project} />;
}

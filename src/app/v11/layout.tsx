import type { Metadata } from "next";
import { Albert_Sans, Anybody } from "next/font/google";
import { developer } from "@/data/game-developer";
import { cn } from "@/lib/utils";
import "./v11.css";

const display = Anybody({ subsets: ["latin"], axes: ["wdth"], variable: "--v11-display", display: "swap" });
const sans = Albert_Sans({ subsets: ["latin"], variable: "--v11-sans", display: "swap" });

const title = `${developer.name} | Unity mobile game developer`;
export const metadata: Metadata = { title: { absolute: title }, description: developer.intro, openGraph: { title, description: developer.intro }, robots: { index: false, follow: true } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className={cn("v11", display.variable, sans.variable)}>{children}</div>;
}

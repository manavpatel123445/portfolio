import type { Metadata } from "next";
import { Lilita_One, Onest } from "next/font/google";
import { developer } from "@/data/game-developer";
import { cn } from "@/lib/utils";
import "./v10.css";

const display = Lilita_One({ subsets: ["latin"], weight: "400", variable: "--v10-display", display: "swap" });
const sans = Onest({ subsets: ["latin"], variable: "--v10-sans", display: "swap" });

const title = `${developer.name} | Unity mobile game developer`;
export const metadata: Metadata = { title: { absolute: title }, description: developer.intro, openGraph: { title, description: developer.intro }, robots: { index: false, follow: true } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className={cn("v10", display.variable, sans.variable)}>{children}</div>;
}

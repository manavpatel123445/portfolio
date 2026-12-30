import type { Metadata } from "next";
import { Gloock, Schibsted_Grotesk } from "next/font/google";
import { me } from "@/data/me";
import { cn } from "@/lib/utils";
import "./v12.css";

const serif = Gloock({ subsets: ["latin"], weight: "400", variable: "--v12-serif", display: "swap" });
const sans = Schibsted_Grotesk({ subsets: ["latin"], variable: "--v12-sans", display: "swap" });

const title = `${me.name} | Web developer and software engineer`, description = `${me.role} ${me.hello}`;
// Search engines should list only one design. Remove `robots` if you choose V12.
export const metadata: Metadata = { title: { absolute: title }, description, openGraph: { title, description }, robots: { index: false, follow: true } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className={cn("v12", serif.variable, sans.variable)}>{children}</div>;
}

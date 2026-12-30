import type { Metadata } from "next";
import { Gloock, Schibsted_Grotesk } from "next/font/google";
import { me } from "@/data/me";
import { cn } from "@/lib/utils";
import "./v12.css";

const serif = Gloock({ subsets: ["latin"], weight: "400", variable: "--v12-serif", display: "swap" });
const sans = Schibsted_Grotesk({ subsets: ["latin"], variable: "--v12-sans", display: "swap" });

const title = `${me.name} | Web developer and software engineer`, description = `${me.role} ${me.hello}`;
const share = { url: "/assets/v12/share.jpg", width: 1200, height: 630, alt: "A desk in evening sun, with the name Manav Patel" };
// This is the home page, so its name and picture show when someone shares the website.
export const metadata: Metadata = { title: { absolute: title }, description, openGraph: { title, description, url: "/", type: "website", images: [share] }, twitter: { card: "summary_large_image", title, description, images: [share.url] } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className={cn("v12", serif.variable, sans.variable)}>{children}</div>;
}

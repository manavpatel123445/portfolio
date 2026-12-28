import type { Metadata } from "next";
import { Epunda_Slab } from "next/font/google";
import V7Page from "@/components/v7/page";
import "./v7.css";

const font = Epunda_Slab({ subsets: ["latin"], variable: "--v7-font", display: "swap" });

// Search engines should list only one design. Remove this if you choose V7.
export const metadata: Metadata = { robots: { index: false, follow: true } };

export default function Page() {
  return <V7Page className={font.variable} />;
}

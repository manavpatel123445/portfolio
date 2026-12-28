import type { Metadata } from "next";
import { Sofia_Sans, Sofia_Sans_Extra_Condensed } from "next/font/google";
import V2Page from "@/components/v2/page";
import "./v2.css";

const body = Sofia_Sans({ subsets: ["latin"], variable: "--v2-sans", display: "swap" });
const display = Sofia_Sans_Extra_Condensed({ subsets: ["latin"], variable: "--v2-display", display: "swap" });

// Search engines should list only one of the two designs. Remove this if you choose V2.
export const metadata: Metadata = { robots: { index: false, follow: true } };

export default function Page() {
  return <V2Page className={`${body.variable} ${display.variable}`} />;
}

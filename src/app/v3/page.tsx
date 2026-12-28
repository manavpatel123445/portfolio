import type { Metadata } from "next";
import { Overpass } from "next/font/google";
import V3Page from "@/components/v3/page";
import "./v3.css";

// Overpass is based on the lettering of highway signs.
const font = Overpass({ subsets: ["latin"], variable: "--v3-font", display: "swap" });

// Search engines should list only one of the designs. Remove this if you choose V3.
export const metadata: Metadata = { robots: { index: false, follow: true } };

export default function Page() {
  return <V3Page className={font.variable} family={font.style.fontFamily} />;
}

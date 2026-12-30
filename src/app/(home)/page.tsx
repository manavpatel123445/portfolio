import { Overpass } from "next/font/google";
import V3Page from "@/components/v3/page";
import "./v3.css";

// Overpass is based on the lettering of highway signs.
const font = Overpass({ subsets: ["latin"], variable: "--v3-font", display: "swap" });

export default function Page() {
  return <V3Page className={font.variable} family={font.style.fontFamily} />;
}

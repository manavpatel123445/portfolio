import { Sofia_Sans, Sofia_Sans_Extra_Condensed } from "next/font/google";
import V2Page from "@/components/v2/page";
import "./v2.css";

const body = Sofia_Sans({ subsets: ["latin"], variable: "--v2-sans", display: "swap" });
const display = Sofia_Sans_Extra_Condensed({ subsets: ["latin"], variable: "--v2-display", display: "swap" });

export default function Page() {
  return <V2Page className={`${body.variable} ${display.variable}`} />;
}

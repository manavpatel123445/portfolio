import { Funnel_Display, Funnel_Sans } from "next/font/google";
import Paint from "@/components/v8/paint";
import { cn } from "@/lib/utils";
import "./v8.css";

const display = Funnel_Display({ subsets: ["latin"], variable: "--v8-display", display: "swap" });
const sans = Funnel_Sans({ subsets: ["latin"], variable: "--v8-sans", display: "swap" });

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Paint className={cn(display.variable, sans.variable)}>{children}</Paint>;
}

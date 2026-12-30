"use client";
import Link from "next/link";
import { config } from "@/data/config";
import { usePage } from "@/lib/use-page";
import { cn } from "@/lib/utils";

const DESIGNS = [["V1", "/"], ["V2", "/v2"], ["V3", "/v3"], ["V7", "/v7"], ["V8", "/v8"], ["V9", "/v9/index.html"], ["V10", "/v10"], ["V11", "/v11"], ["V12", "/v12"]];

/** Lets you compare the designs. Turn it off in config.ts when you have chosen one. */
export default function DesignSwitch() {
  const pathname = usePage();
  if (!config.showDesignSwitch || !DESIGNS.some(([, href]) => href === pathname)) return null;
  return (
    <nav aria-label="Compare designs" className="fixed bottom-3 left-3 z-50 flex md:left-1/2 md:-translate-x-1/2 rounded-md bg-black p-1 text-sm font-bold text-white shadow-lg print:hidden">
      {DESIGNS.map(([name, href]) => {
        const look = cn("rounded px-1 py-2 text-xs min-[400px]:px-1.5 min-[400px]:text-sm min-[430px]:px-2 md:px-4", pathname === href ? "bg-white text-black" : "hover:bg-white/20");
        // V9 is plain files in public/v9, not a page of this app.
        return href.endsWith(".html")
          ? <a key={name} href={href} className={look}>{name}</a>
          : <Link key={name} href={href} aria-current={pathname === href ? "page" : undefined} className={look}>{name}</Link>;
      })}
    </nav>
  );
}

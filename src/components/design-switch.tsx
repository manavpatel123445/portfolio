"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { config } from "@/data/config";
import { cn } from "@/lib/utils";

const DESIGNS = [["V1", "/"], ["V2", "/v2"], ["V3", "/v3"], ["V7", "/v7"], ["V8", "/v8"]];

/** Lets you compare the designs. Turn it off in config.ts when you have chosen one. */
export default function DesignSwitch() {
  const pathname = usePathname();
  if (!config.showDesignSwitch || !DESIGNS.some(([, href]) => href === pathname)) return null;
  return (
    <nav aria-label="Compare designs" className="fixed bottom-3 left-3 z-50 flex md:left-1/2 md:-translate-x-1/2 rounded-md bg-black p-1 text-sm font-bold text-white shadow-lg print:hidden">
      {DESIGNS.map(([name, href]) => (
        <Link key={name} href={href} aria-current={pathname === href ? "page" : undefined} className={cn("rounded px-3 py-2 md:px-4", pathname === href ? "bg-white text-black" : "hover:bg-white/20")}>
          {name}
        </Link>
      ))}
    </nav>
  );
}

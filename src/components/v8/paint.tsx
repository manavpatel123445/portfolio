"use client";
import { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { config } from "@/data/config";
import { cn } from "@/lib/utils";

/**
 * THE COLOURS OF V8: two colours and a little of a third. The first set is the one people see.
 * main = dark parts, and the words on light parts. paper = light parts, and the words on dark parts. pop = small things only.
 */
export const COLOURS = [
  { name: "Green", main: "#0e3b30", paper: "#eff3e8", pop: "#ff9b54" },
  { name: "Wine", main: "#4f0d2a", paper: "#fbe9ec", pop: "#ff9466" },
  { name: "Petrol", main: "#0b4556", paper: "#e6f3f4", pop: "#ffb224" },
  { name: "Violet", main: "#2d155c", paper: "#f1ecfb", pop: "#ffc14d" },
];

const KEY = "v8-colour";
let chosen: number | null = null;
const listeners = new Set<() => void>();
const read = () => {
  if (!config.showDesignSwitch) return 0;
  if (chosen === null) { try { chosen = Number(localStorage.getItem(KEY)) || 0; } catch { chosen = 0; } }
  return COLOURS[chosen] ? chosen : 0;
};
const listen = (changed: () => void) => { listeners.add(changed); return () => { listeners.delete(changed); }; };
const choose = (index: number) => {
  chosen = index;
  try { localStorage.setItem(KEY, `${index}`); } catch { /* The choice is only kept until you close the page. */ }
  listeners.forEach((changed) => changed());
};

/** Gives V8 its colours. While you compare designs, it also shows buttons to try the other sets. */
export default function Paint({ className, children }: { className: string; children: React.ReactNode }) {
  const index = useSyncExternalStore(listen, read, () => 0);
  const front = usePathname() === "/v8";
  const { main, paper, pop } = COLOURS[index];
  return (
    <div className={cn("v8", className)} style={{ "--main": main, "--paper": paper, "--pop": pop } as React.CSSProperties}>
      {children}
      {config.showDesignSwitch && front && (
        <div role="group" aria-label="Try other colours" className="v8-try">
          {/* Phones have little space, so they get one button that goes to the next set. */}
          <button type="button" className="v8-try-next" onClick={() => choose((index + 1) % COLOURS.length)} aria-label="Next colours" style={{ background: `linear-gradient(135deg, ${main} 50%, ${paper} 50%)` }}><span style={{ background: pop }} /></button>
          {COLOURS.map((set, i) => (
            <button key={set.name} type="button" aria-pressed={i === index} aria-label={set.name} title={set.name} onClick={() => choose(i)} style={{ background: `linear-gradient(135deg, ${set.main} 50%, ${set.paper} 50%)` }}>
              <span style={{ background: set.pop }} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

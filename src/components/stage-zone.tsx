"use client";
import type { CSSProperties, ReactNode } from "react";
import { useStage, useStageState, type Stage } from "@/lib/stage";

export function StageZone({ stage, children }: { stage: Partial<Stage>; children: ReactNode }) {
  const { ref } = useStage<HTMLDivElement>(stage);
  return <div ref={ref}>{children}</div>;
}

const GLOW_X = { left: "24%", center: "50%", right: "76%" };

/** The coloured light behind the keyboard. It changes with each project. */
export function StageLight() {
  const { color, side } = useStageState();
  return (
    <div
      aria-hidden
      className="stage-light pointer-events-none fixed inset-0 -z-20"
      style={{ "--stage-color": color, "--stage-x": GLOW_X[side] } as CSSProperties}
    />
  );
}

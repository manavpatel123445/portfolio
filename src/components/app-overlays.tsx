"use client";

import Particles from "@/components/Particles";
import RemoteCursors from "@/components/realtime/remote-cursors";
import SampleNotice from "@/components/sample-notice";
import MotionNudge from "@/components/motion-nudge";
import { usePerfProfile } from "@/hooks/use-perf-profile";
import { usePage } from "@/lib/use-page";

export default function AppOverlays() {
  const isHome = usePage() === "/v1";

  const { particleCount, maxDpr, disableDecorative } = usePerfProfile();

  return (
    <>
      {particleCount > 0 && (
        <Particles
          className="fixed inset-0 -z-10 animate-fade-in"
          quantity={particleCount}
          maxDpr={maxDpr}
        />
      )}
      {isHome && <RemoteCursors />}
      {isHome && <MotionNudge />}
      <SampleNotice />
    </>
  );
}

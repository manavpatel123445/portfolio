"use client";
import type { ReactNode } from "react";

// No loading screen: text shows at once and the 3D keyboard appears when it is ready.
const READY = { isLoading: false, loadingPercent: 100, bypassLoading: () => {} };

export const usePreloader = () => READY;

export default function Preloader({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

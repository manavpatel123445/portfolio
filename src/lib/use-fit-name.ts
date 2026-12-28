"use client";
import { useEffect, useRef } from "react";

/** Makes the words of a heading fill its width: one line on wide screens, one word per line on phones. */
export function useFitName(maxHeight: { wide: number; phone: number }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const { wide, phone } = maxHeight;
  useEffect(() => {
    const heading = ref.current;
    if (!heading) return;
    const fit = () => {
      heading.style.fontSize = "";
      const oneLine = window.innerWidth >= 768;
      const { fontSize, columnGap } = getComputedStyle(heading);
      const widths = Array.from(heading.children, (word) => (word as HTMLElement).offsetWidth);
      const used = oneLine
        ? widths.reduce((sum, width) => sum + width, (parseFloat(columnGap) || 0) * (widths.length - 1))
        : Math.max(...widths);
      const size = parseFloat(fontSize) * heading.clientWidth / used;
      heading.style.fontSize = `${Math.min(size, window.innerHeight * (oneLine ? wide : phone))}px`;
    };
    document.fonts.ready.then(fit);
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [wide, phone]);
  return ref;
}

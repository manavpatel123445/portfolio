/** On these screens nothing stays still while you scroll. Keep it the same as in v8.css. */
export const PLAIN = "(prefers-reduced-motion: reduce), (max-height: 559px)";

export const clamp = (n: number) => Math.min(1, Math.max(0, n));
export const ease = (n: number) => { const t = clamp(n); return t * t * (3 - 2 * t); };
/** 0 before the part starts, 1 after it ends. */
export const during = (t: number, [from, to]: number[]) => ease((t - from) / (to - from));

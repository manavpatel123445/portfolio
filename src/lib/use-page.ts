import { usePathname } from "next/navigation";

/** The address of this page without the "/" at the end, which GitHub Pages adds. */
export const usePage = () => (usePathname() ?? "/").replace(/(.)\/$/, "$1");

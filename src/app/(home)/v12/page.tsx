import type { Metadata } from "next";
import V12Page from "@/components/v12/page";

// V12 is the home page now. This old address still works, and tells search engines to use "/".
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Page() {
  return <V12Page />;
}

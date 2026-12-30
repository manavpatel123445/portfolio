"use client";

import { usePathname } from "next/navigation";
import Header from "@/components/header/header";
import Footer from "@/components/footer/footer";
import AppOverlays from "@/components/app-overlays";
import DesignSwitch from "@/components/design-switch";
import SampleNotice from "@/components/sample-notice";

/**
 * Wraps the app shell. The `/components*` showcase routes are rendered
 * "bare" (no header / footer / decorative overlays) so the component
 * galleries can be judged in isolation. Everything else gets full chrome.
 */
export default function SiteFrame({
  children,
  githubStars,
}: {
  children: React.ReactNode;
  githubStars?: React.ReactNode;
}) {
  const pathname = usePathname();
  const bare = pathname?.startsWith("/components") ?? false;

  if (bare) return <>{children}</>;
  // Designs V2, V3, V7, V8, V10, V11 and V12 have their own header, footer and background.
  if (/^\/v([2378]|1[012])(\/|$)/.test(pathname ?? "")) return <>{children}<DesignSwitch />{/* V12 has no sample content. */ !pathname?.startsWith("/v12") && <SampleNotice />}</>;

  return (
    <>
      <Header githubStars={githubStars} />
      {children}
      <Footer />
      <AppOverlays />
      <DesignSwitch />
    </>
  );
}

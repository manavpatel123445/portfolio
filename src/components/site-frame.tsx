"use client";

import Header from "@/components/header/header";
import Footer from "@/components/footer/footer";
import AppOverlays from "@/components/app-overlays";
import DesignSwitch from "@/components/design-switch";
import SampleNotice from "@/components/sample-notice";
import { usePage } from "@/lib/use-page";

/** Adds the parts around each page. Visitors start on V12 at "/", which has everything it needs and gets nothing extra. */
export default function SiteFrame({ children }: { children: React.ReactNode }) {
  const page = usePage();
  // V1 and the resume share one header, footer and background.
  if (page === "/v1" || page === "/resume") {
    return (
      <>
        <Header />
        {children}
        <Footer />
        <AppOverlays />
        <DesignSwitch />
      </>
    );
  }
  // Designs V2, V3, V7, V8, V10 and V11 have their own. They still have sample content.
  if (/^\/v([2378]|1[01])(\/|$)/.test(page)) return <>{children}<DesignSwitch /><SampleNotice /></>;
  return <>{children}</>;
}

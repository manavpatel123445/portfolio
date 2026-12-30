import SampleNotice from "@/components/sample-notice";

/** V10 has its own header, footer and background. Only the "Sample content" note is added. */
export default function SiteFrame({ children }: { children: React.ReactNode }) {
  return <>{children}<SampleNotice /></>;
}

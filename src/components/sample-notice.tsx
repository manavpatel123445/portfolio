import { config } from "@/data/config";

export default function SampleNotice() {
  if (!config.showSampleNotice) return null;
  return (
    <p data-sample-notice className="pointer-events-none fixed bottom-3 right-3 z-50 rounded-md bg-amber-300 px-3 py-1.5 text-sm font-semibold text-black print:hidden">
      Sample<span className="max-[540px]:hidden"> content</span>
    </p>
  );
}

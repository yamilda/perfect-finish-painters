// One-line explainer shown under a price range so a "starting at" number isn't
// read as a quote. Wording agreed for Brandon to confirm (Dec 22, 2026).
export default function PriceIncludesNote({ children, className = "" }: { children?: React.ReactNode; className?: string }) {
  return (
    <p className={`text-[#475569] text-sm leading-relaxed bg-white border border-[#e2e8f0] border-l-4 border-l-[#2563eb] rounded-lg px-4 py-3 mt-4 ${className}`}>
      <strong className="text-[#1e3a5f]">What a starting price includes:</strong>{" "}
      {children ??
        "standard prep, the materials, the work described on this page, and cleanup. These are typical ranges, not quotes. Anything extra a job turns out to need, like bigger repairs or extra coats for a big color change, is listed in your free written estimate before we start."}
    </p>
  );
}

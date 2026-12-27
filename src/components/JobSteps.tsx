import ScrollReveal from "@/components/ScrollReveal";

// Numbered "how the job goes" steps for a service page. Same look as the
// process list on /interior-painting. `gray` picks the light gray band so the
// section alternates with its neighbors.
export default function JobSteps({ heading, steps, gray = false }: { heading: string; steps: { title: string; desc: string }[]; gray?: boolean }) {
  return (
    <section className={`py-16 px-4 sm:px-6 lg:px-8${gray ? " bg-[#f1f5f9]" : ""}`}>
      <div className="max-w-4xl mx-auto">
        <ScrollReveal>
          <h2 className="text-3xl font-bold text-[#1e3a5f] mb-8">{heading}</h2>
        </ScrollReveal>
        <ol className="space-y-6">
          {steps.map((step, i) => (
            <li key={step.title}>
              <ScrollReveal>
                <div className="flex gap-4 items-start">
                  <div className="w-10 h-10 bg-[#2563eb] rounded-full flex items-center justify-center text-white font-bold shrink-0">{i + 1}</div>
                  <div>
                    <h3 className="text-[#1e3a5f] font-semibold text-lg">{step.title}</h3>
                    <p className="text-[#64748b] mt-1">{step.desc}</p>
                  </div>
                </div>
              </ScrollReveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

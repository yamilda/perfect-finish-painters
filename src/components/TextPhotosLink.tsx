// Text-your-project-photos link. An sms: link to the business cell with a short
// prefilled message (service/town when the page knows them). Phones open the
// messaging app; desktop visitors still see the number to text.
// `?&body=` is the form both iOS and Android Messages accept.
//
// English pages also get "Or send a quick request" next to it: the short form with
// photo upload (QuickEstimate.tsx), opened in a dialog. Pass quick={false} where a
// form is already on screen.

import QuickEstimateButton from "@/components/QuickEstimate";

const SMS_NUMBER = "+16093774226";
export const TEXT_NUMBER_DISPLAY = "(609) 377-4226";

export function smsHref({ service, town, lang = "en" }: { service?: string; town?: string; lang?: "en" | "es" } = {}) {
  const parts =
    lang === "es"
      ? ["Hola Perfect Finish, quisiera un estimado gratis. Le envío fotos de mi proyecto."]
      : ["Hi Perfect Finish, I'd like a free estimate. Here are photos of my project."];
  if (service) parts.push(lang === "es" ? `Servicio: ${service}.` : `Service: ${service}.`);
  if (town) parts.push(lang === "es" ? `Ciudad: ${town}, NJ.` : `Town: ${town}, NJ.`);
  return `sms:${SMS_NUMBER}?&body=${encodeURIComponent(parts.join(" "))}`;
}

interface Props {
  service?: string;
  town?: string;
  tone?: "light" | "dark";
  lang?: "en" | "es";
  align?: "start" | "center";
  className?: string;
  /** Show the quick-request button (English only). */
  quick?: boolean;
}

export default function TextPhotosLink({ service, town, tone = "light", lang = "en", align = "start", className = "", quick = true }: Props) {
  const color =
    tone === "dark"
      ? "text-white/85 hover:text-white decoration-white/40"
      : "text-[#1e3a5f] hover:text-[#2563eb] decoration-[#2563eb]/40";
  const justify = align === "center" ? "justify-center text-center" : "justify-center sm:justify-start text-center sm:text-left";
  const withQuick = quick && lang === "en";
  return (
    <div className={`mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 ${justify} ${className}`}>
      <a
        href={smsHref({ service, town, lang })}
        className={`inline-flex items-center gap-2 text-[15px] sm:text-base font-medium underline underline-offset-4 transition-colors ${color}`}
      >
        <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.86 9.86 0 01-4-.83L3 20l1.4-3.72A7.6 7.6 0 013 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
        {lang === "es" ? (
          <span>
            O envíe fotos <span className="hidden sm:inline">de su proyecto </span>por texto al{" "}
            <span className="whitespace-nowrap">{TEXT_NUMBER_DISPLAY}</span>
          </span>
        ) : (
          <span>
            Or text photos <span className="hidden sm:inline">of your project </span>to{" "}
            <span className="whitespace-nowrap">{TEXT_NUMBER_DISPLAY}</span>
          </span>
        )}
      </a>
      {withQuick && <QuickEstimateButton service={service} town={town} tone={tone} placement={tone === "dark" ? "cta" : "hero"} />}
    </div>
  );
}

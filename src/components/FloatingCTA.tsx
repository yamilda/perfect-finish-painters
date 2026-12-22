"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { smsHref } from "@/components/TextPhotosLink";

export default function FloatingCTA() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.querySelector("section");

    // Pages without a <section> hero (privacy/terms/accessibility use plain
    // divs) would otherwise never show the CTA — fall back to a scroll offset.
    if (!hero) {
      const handleScroll = () => setVisible(window.scrollY > 300);
      window.addEventListener("scroll", handleScroll, { passive: true });
      handleScroll();
      return () => window.removeEventListener("scroll", handleScroll);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        // Show floating CTA when hero is NOT in viewport
        setVisible(!entry.isIntersecting);
      },
      { threshold: 0 }
    );

    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className={`fixed bottom-0 left-0 right-0 z-50 md:hidden transition-transform duration-300 ${
        visible ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <div className="bg-white/95 backdrop-blur-sm border-t border-[#e2e8f0] px-3 py-3 flex gap-2">
        <a
          href="tel:+16093774226"
          className="flex-1 bg-[#1e3a5f] text-white py-3 rounded-full text-sm font-semibold text-center transition-colors hover:bg-[#162d4a] inline-flex items-center justify-center gap-2"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
            />
          </svg>
          Call
        </a>
        <a
          href={smsHref()}
          className="flex-1 border-2 border-[#1e3a5f] text-[#1e3a5f] py-2.5 rounded-full text-sm font-semibold text-center transition-colors hover:bg-[#f1f5f9] inline-flex items-center justify-center gap-1.5"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.86 9.86 0 01-4-.83L3 20l1.4-3.72A7.6 7.6 0 013 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          Text Photos
        </a>
        <Link
          href="/quiz"
          className="flex-1 bg-[#2563eb] hover:bg-[#1d4ed8] text-white py-3 rounded-full text-sm font-semibold text-center transition-colors inline-flex items-center justify-center gap-2"
        >
          Free Estimate
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 7l5 5m0 0l-5 5m5-5H6"
            />
          </svg>
        </Link>
      </div>
    </div>
  );
}

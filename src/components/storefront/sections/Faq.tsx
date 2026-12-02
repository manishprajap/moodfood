"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useStorefront } from "../context";
import { SectionHead } from "../shared";

export function Faq() {
  const { t } = useStorefront();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="awadhi-faq scroll-mt-24 mx-auto max-w-[900px] px-5 py-16 sm:px-8 sm:py-20">
      <SectionHead eyebrow={t.faq.eyebrow} title={t.faq.title} />
      <div className="grid gap-3">
        {t.faq.items.map(([question, answer], index) => {
          const isOpen = open === index;
          return (
            <div key={question} className={`rounded-2xl border bg-[#ffffff] transition ${isOpen ? "border-[#e9c46a]" : "border-[#e9c46a]/40"}`}>
              <button type="button" onClick={() => setOpen(isOpen ? null : index)} aria-expanded={isOpen} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6">
                <span className="text-sm font-bold text-[#4a2477] sm:text-base">{question}</span>
                <ChevronDown size={18} className={`shrink-0 text-[#a97b1e] transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
              </button>
              <div className={`grid transition-all duration-300 ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                <div className="overflow-hidden">
                  <p className="px-5 pb-5 text-sm leading-7 text-[#6e5a86] sm:px-6">{answer}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

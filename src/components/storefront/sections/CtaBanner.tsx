"use client";

import { ArrowUpRight } from "lucide-react";
import { useStorefront } from "../context";
import { Reveal } from "../shared";
import { whatsAppUrl } from "../utils";

export function CtaBanner() {
  const { t } = useStorefront();
  return (
    <section className="awadhi-cta-banner mx-auto max-w-[1320px] px-5 pb-16 sm:px-8 sm:pb-20 lg:px-12">
      <Reveal>
        <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#4a2477] via-[#6a3aa2] to-[#8a5cc4] px-6 py-11 text-white sm:px-10 sm:py-14 lg:px-16">
          <div className="absolute -right-10 -top-24 h-72 w-72 rounded-full border-[1px] border-white/20" />
          <div className="absolute -right-2 -top-16 h-56 w-56 rounded-full border-[1px] border-white/15" />
          <div className="relative flex flex-col justify-between gap-7 md:flex-row md:items-end">
            <div>
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#f6dc9a]">{t.cta.eyebrow}</p>
              <h2 className="serif max-w-xl text-4xl leading-tight sm:text-5xl">{t.cta.title}</h2>
              <p className="mt-4 text-sm text-white/80">{t.cta.description}</p>
            </div>
            <a href={whatsAppUrl(t.whatsapp.footerOrder)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 self-start rounded-full bg-[#f6dc9a] px-6 py-3.5 text-xs font-extrabold text-[#3a1462] transition hover:-translate-y-0.5 md:self-auto">
              {t.cta.button} <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useStorefront } from "../context";
import { SectionHead } from "../shared";

export function Cuisines() {
  const { t } = useStorefront();
  return (
    <section id="cuisines" className="scroll-mt-24 mx-auto max-w-[1320px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
      <SectionHead eyebrow={t.cuisines.eyebrow} title={t.cuisines.title} text={t.cuisines.description} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {t.cuisines.items.map(([label, text, color], index) => (
          <article key={label} className="glow-card relative overflow-hidden rounded-2xl border border-[#e9c46a]/40 bg-white/80 p-6 transition duration-300 hover:-translate-y-1">
            <span className="cuisine-orb absolute -bottom-6 -right-6 h-20 w-20 rounded-full" style={{ background: color, animationDelay: `${index * 400}ms` }} aria-hidden="true" />
            <h3 className="relative text-lg font-bold text-[#35153b]">{label}</h3>
            <p className="relative mt-2 text-sm leading-6 text-[#766b7d]">{text}</p>
            <Link href="/products" className="relative mt-5 inline-flex text-xs font-bold text-[#712a82] hover:text-[#a97b1e]">
              {t.cuisines.exploreProducts} <ArrowRight size={14} className="ml-1" />
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}

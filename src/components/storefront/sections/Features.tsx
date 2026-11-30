"use client";

import { useStorefront } from "../context";
import { Reveal } from "../shared";

export function Features() {
  const { t } = useStorefront();
  return (
    <section className="border-y border-[#e9c46a]/50 bg-gradient-to-r from-[#fffaf0] via-[#fbefcc] to-[#fffaf0]">
      <div className="mx-auto grid max-w-[1320px] grid-cols-2 divide-x divide-[#ded7cb] px-5 py-5 sm:px-8 md:grid-cols-4 lg:px-12">
        {t.featureItems.map(({ number, title, caption }, i) => (
          <Reveal key={number} delay={i * 100}>
            <div className="group flex items-center gap-3 px-3 py-3 sm:px-5">
              <span className="serif hidden text-xl text-[#712a82] transition duration-300 group-hover:scale-125 sm:block">{number}</span>
              <div>
                <p className="text-xs font-bold text-[#35153b] sm:text-sm">{title}</p>
                <p className="mt-1 text-[10px] text-[#766b7d] sm:text-[11px]">{caption}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

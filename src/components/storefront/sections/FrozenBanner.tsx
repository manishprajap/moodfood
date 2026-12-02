"use client";

import { ArrowDown } from "lucide-react";
import { useStorefront } from "../context";
import { Reveal } from "../shared";

export function FrozenBanner() {
  const { t, catalog } = useStorefront();
  const frozenProduct = catalog.find((product) => product.frozen);
  return (
    <section className="awadhi-frozen-banner px-5 pb-16 sm:px-8 sm:pb-20 lg:px-12">
      <Reveal>
        <div className="relative mx-auto max-w-[1320px] overflow-hidden rounded-[26px] bg-[#f2eaf5]">
          <div className="absolute inset-0 grain opacity-40" />
          <div className="relative grid items-center gap-8 p-6 sm:p-10 md:grid-cols-[1fr_0.75fr] md:p-12 lg:px-16 lg:py-14">
            <div>
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.19em] text-[#897b90]">{t.frozen.eyebrow}</p>
              <h2 className="serif max-w-lg text-3xl leading-tight sm:text-4xl">{t.frozen.title}</h2>
              <p className="mt-4 max-w-md text-sm leading-6 text-[#766b7d]">{t.frozen.description}</p>
              <a href="#frozen-menu" className="btn-shine mt-6 inline-flex items-center gap-2 rounded-full bg-[#fff] px-5 py-3 text-xs font-bold text-[#35153b] transition hover:-translate-y-0.5 hover:bg-white hover:shadow-lg">
                {t.frozen.button} <ArrowDown size={14} className="animate-bounce" />
              </a>
            </div>
            <div id="frozen-menu" className="anim-float-slow relative mx-auto aspect-[4/5] w-full max-w-[360px] rotate-1 overflow-hidden rounded-2xl shadow-[0_16px_45px_rgba(54,39,20,0.18)] transition duration-500 hover:rotate-0 hover:scale-[1.03]">
              {frozenProduct ? (
                <div
                  role="img"
                  aria-label={t.frozen.imageAlt}
                  className="absolute inset-0 bg-cover bg-center"
                  style={{ backgroundImage: `url('${frozenProduct.image}')` }}
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-[#e7dfee] to-[#f8f4fa]" aria-hidden="true" />
              )}
              <div className="absolute right-3 top-3 animate-pulse rounded-full bg-white px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-wider text-[#358090] shadow">{t.frozen.comingSoon}</div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

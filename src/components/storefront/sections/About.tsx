"use client";

import Image from "next/image";
import { api, useApi } from "@/lib/storefront-api";
import { useStorefront } from "../context";
import { safeImageUrl } from "../i18n";
import { Reveal } from "../shared";

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1200&q=85";

export function About() {
  const { t } = useStorefront();
  const { data: content } = useApi("cms-about-us", api.aboutUs);

  if (content?.length) {
    return (
      <>
        {content.map((item, index) => (
          <section
            key={item.id}
            id={index === 0 ? "story" : undefined}
            className="scroll-mt-24 mx-auto grid max-w-[1320px] items-center gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1fr_0.95fr] lg:gap-20 lg:px-12 lg:py-24"
          >
            <Reveal className="relative mx-auto w-full max-w-[550px]">
              <div
                className="food-photo relative aspect-[1.2/1] rounded-[26px] bg-[#e8ddc8]"
                style={{ backgroundImage: `url('${safeImageUrl(item.imageUrl, FALLBACK_IMAGE)}')` }}
                role="img"
                aria-label={item.title}
              >
                <div className="absolute bottom-4 left-4 w-[104px] overflow-hidden rounded-xl border-2 border-white/80 shadow-lg sm:bottom-5 sm:left-5 sm:w-[120px]">
                  <Image src="/brand/mood-food-logo-new.png" alt={t.story.logoAlt} width={956} height={768} className="h-auto w-full" />
                </div>
              </div>
            </Reveal>
            <Reveal delay={150} className="max-w-lg pt-3 lg:pt-0">
              <h2 className="serif text-4xl leading-[1.08] sm:text-5xl">{item.title}</h2>
              <p className="mt-5 whitespace-pre-line text-sm leading-7 text-[#766b7d]">{item.body}</p>
            </Reveal>
          </section>
        ))}
      </>
    );
  }

  return (
    <section id="story" className="scroll-mt-24 mx-auto grid max-w-[1320px] items-center gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1fr_0.95fr] lg:gap-20 lg:px-12 lg:py-24">
      <Reveal className="relative mx-auto w-full max-w-[550px]">
        <div className="food-photo relative aspect-[1.2/1] rounded-[26px] bg-[#e8ddc8]" style={{ backgroundImage: `url('${safeImageUrl(t.story.image, FALLBACK_IMAGE)}')` }} role="img" aria-label={t.story.imageAlt}>
          <div className="absolute bottom-4 left-4 w-[104px] overflow-hidden rounded-xl border-2 border-white/80 shadow-lg sm:bottom-5 sm:left-5 sm:w-[120px]">
            <Image src="/brand/mood-food-logo-new.png" alt={t.story.logoAlt} width={956} height={768} className="h-auto w-full" />
          </div>
        </div>
        <div className="anim-float absolute -bottom-4 -right-2 grid h-[116px] w-[116px] place-items-center rounded-full border-[5px] border-[#fff] bg-[#eee2f2] text-center sm:-right-4 sm:h-[136px] sm:w-[136px]">
          <div>
            <span className="block animate-spin text-2xl" style={{ animationDuration: "10s" }}>✳</span>
            <span className="mt-1 block whitespace-pre-line text-[9px] font-extrabold uppercase leading-4 tracking-[0.12em] text-[#51465a]">{t.story.stamp}</span>
          </div>
        </div>
      </Reveal>
      <Reveal delay={150} className="max-w-lg pt-3 lg:pt-0">
        <p className="eyebrow mb-3 flex items-center gap-2.5 text-[10px] font-bold uppercase tracking-[0.19em] text-[#712a82]">{t.story.eyebrow}</p>
        <h2 className="serif text-4xl leading-[1.08] sm:text-5xl">{t.story.title} <span className="italic text-[#712a82]">{t.story.emphasized}</span></h2>
        <p className="mt-5 text-sm leading-7 text-[#766b7d]">{t.story.paragraphOne}</p>
        <p className="mt-4 text-sm leading-7 text-[#766b7d]">{t.story.paragraphTwo}</p>
      </Reveal>
    </section>
  );
}

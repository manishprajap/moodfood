"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight, ChevronLeft, ChevronRight, Clock3, Sparkles } from "lucide-react";
import { useStorefront } from "../context";
import { ParticleField } from "../shared";
import { whatsAppUrl } from "../utils";

export function HeroSlider() {
  const { t: copy } = useStorefront();
  const heroSlides = copy.heroSlides;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);
  const total = heroSlides.length;

  const go = useCallback((index: number) => setActive((index + total) % total), [total]);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => setActive((current) => (current + 1) % total), 5500);
    return () => window.clearInterval(timer);
  }, [paused, total, active]);

  return (
    <section
      className="hero-banner relative"
      aria-roledescription={copy.aria.carouselRole}
      aria-label={copy.aria.carousel}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(event) => { touchX.current = event.touches[0].clientX; }}
      onTouchEnd={(event) => {
        if (touchX.current === null) return;
        const delta = event.changedTouches[0].clientX - touchX.current;
        if (Math.abs(delta) > 45) go(active + (delta < 0 ? 1 : -1));
        touchX.current = null;
      }}
    >
      <div className="hero-bgs" aria-hidden="true">
        {heroSlides.map((slide, index) => (
          <div key={slide.tag} className={`hero-bg ${index === active ? "is-active" : ""}`}>
            <div className={`hero-bg-photo ${slide.contain ? "is-blurred" : ""}`} style={{ backgroundImage: `url('${slide.image}')` }} />
            {slide.contain && (
              <div className="hero-poster absolute inset-y-8 right-[5%] hidden w-[40%] lg:block" style={{ backgroundImage: `url('${slide.image}')` }} />
            )}
            <div className="hero-bg-overlay" />
          </div>
        ))}
      </div>
      <ParticleField />

      <div className="mx-auto flex min-h-[400px] max-w-[1320px] flex-col justify-between px-5 pb-5 pt-8 sm:min-h-[420px] sm:px-8 sm:pt-9 lg:min-h-[430px] lg:px-12 lg:pt-9">
        <div className="hero-stage">
          {heroSlides.map((slide, index) => {
            const isActive = index === active;
            const href = slide.href === "whatsapp" ? whatsAppUrl(copy.whatsapp.heroOrder) : slide.href;
            return (
              <div
                key={slide.tag}
                className={`hero-slide ${isActive ? "is-active" : ""}`}
                role="group"
                aria-roledescription={copy.aria.slideRole}
                aria-label={copy.aria.slideCount.replace("{current}", String(index + 1)).replace("{total}", String(total))}
                aria-hidden={!isActive}
              >
                <div className="hero-copy max-w-[560px]">
                  <div className="hero-anim mb-3 inline-flex items-center gap-2 rounded-full border border-white/40 bg-[#ffffff]/15 px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-sm" style={{ "--d": "0.05s" } as React.CSSProperties}>
                    <Sparkles size={13} className="text-white" />
                    {slide.badge}
                  </div>
                  <h1 className="hero-anim serif text-[clamp(2rem,4.2vw,3.7rem)] leading-[1.02] text-white" style={{ "--d": "0.15s" } as React.CSSProperties}>
                    {slide.lineOne}
                    <br />
                    <span className="hero-underline relative inline-block text-[#f6dc9a]">{slide.lineTwo}</span>
                  </h1>
                  <p className="hero-anim mt-4 max-w-[460px] text-[15px] leading-7 text-white/90 sm:text-base" style={{ "--d": "0.28s" } as React.CSSProperties}>{slide.body}</p>
                  <div className="hero-anim mt-5 flex flex-wrap items-center gap-3" style={{ "--d": "0.4s" } as React.CSSProperties}>
                    <a
                      href={href}
                      tabIndex={isActive ? 0 : -1}
                      {...(slide.href === "whatsapp" ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="inline-flex items-center gap-3 rounded-full bg-[#ffffff] px-6 py-3.5 text-sm font-bold text-[#4a2477] transition hover:-translate-y-0.5 hover:bg-[#f6dc9a]"
                    >
                      {slide.cta}
                      <ArrowRight size={16} />
                    </a>
                    <a href="#how" tabIndex={isActive ? 0 : -1} className="inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-bold text-white transition hover:bg-[#ffffff]/15">
                      {copy.hero.seeHow} <ArrowDown size={14} />
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex items-center gap-4 sm:gap-8">
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => go(active - 1)} aria-label={copy.aria.previousBanner} className="grid h-11 w-11 place-items-center rounded-full border border-white/40 bg-[#000000]/20 text-white backdrop-blur-sm transition hover:bg-[#ffffff] hover:text-[#4a2477]"><ChevronLeft size={18} /></button>
            <button type="button" onClick={() => go(active + 1)} aria-label={copy.aria.nextBanner} className="grid h-11 w-11 place-items-center rounded-full border border-white/40 bg-[#000000]/20 text-white backdrop-blur-sm transition hover:bg-[#ffffff] hover:text-[#4a2477]"><ChevronRight size={18} /></button>
          </div>
          <div className="flex items-center gap-2" role="tablist" aria-label={copy.aria.chooseBanner}>
            {heroSlides.map((slide, index) => (
              <button
                key={slide.tag}
                type="button"
                role="tab"
                aria-selected={index === active}
                aria-label={`${copy.aria.showBanner} ${index + 1}`}
                onClick={() => go(index)}
                className={`hero-dot ${index === active ? "is-active" : ""}`}
              >
                <span key={`${index}-${active}`} className="hero-dot-fill" style={{ animationPlayState: paused ? "paused" : "running" }} />
              </button>
            ))}
          </div>
          <p className="hidden text-xs font-semibold text-white/80 sm:block">
            {String(active + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </p>
          <div className="ml-auto hidden items-center gap-3 rounded-2xl border border-white/30 bg-[#3a1462]/70 p-3 backdrop-blur-md md:flex">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#ffffff]/15 text-white"><Clock3 size={18} /></span>
            <span>
              <span className="block text-xs font-bold text-white">{copy.hero.planning}</span>
              <span className="mt-0.5 block text-[10px] text-white/75">{copy.hero.orderAhead}</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

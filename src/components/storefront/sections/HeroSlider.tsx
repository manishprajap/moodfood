"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowRight, ChevronLeft, ChevronRight, Clock3, Search } from "lucide-react";
import { advanceOrderHours } from "@/lib/catalog";
import { api } from "@/lib/storefront-api";
import { useStorefront } from "../context";
import { localizeProductText } from "../i18n";
import { ParticleField } from "../shared";
import { whatsAppUrl } from "../utils";
import { Features } from "./Features";

const fallbackHeroImages = [
  { src: "/products/butter-chicken-1.jpeg", alt: "Butter chicken curry" },
  { src: "/products/butter-chicken-2.jpeg", alt: "Butter chicken curry close-up" },
];

export function HeroSlider() {
  const { t: copy, language, catalog, categories, setProductSearchResults } = useStorefront();
  const heroSlides = copy.heroSlides;
  const slide = heroSlides[0];
  const [searchQuery, setSearchQuery] = useState("");
  const [searchCategory, setSearchCategory] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const imageSlides = useMemo(() => {
    const images = new Map<string, { src: string; alt: string }>();
    for (const product of catalog) {
      if (product.image) images.set(product.image, { src: product.image, alt: product.name });
      if (images.size >= 3) break;
    }
    for (const image of fallbackHeroImages) {
      if (images.size >= 2) break;
      if (!images.has(image.src)) images.set(image.src, image);
    }
    return [...images.values()];
  }, [catalog]);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);
  const total = imageSlides.length;
  const activeImage = active % total;
  const searchCategories = useMemo(
    () => categories.filter((category) => catalog.some((product) => product.category.trim() === category.trim())),
    [catalog, categories],
  );

  const go = useCallback((index: number) => setActive((index + total) % total), [total]);

  useEffect(() => {
    if (paused || total < 2) return;
    const timer = window.setInterval(() => setActive((current) => (current + 1) % total), 5500);
    return () => window.clearInterval(timer);
  }, [paused, total]);

  async function searchMenu(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearching(true);
    setSearchError("");
    try {
      const query = searchQuery.trim();
      const results = query.length >= 2
        ? await api.searchProducts(query)
        : query
          ? catalog.filter((product) =>
              [product.name, product.category, product.cuisine, product.description, product.pack, product.badge ?? ""]
                .some((value) => value.toLocaleLowerCase().includes(query.toLocaleLowerCase())),
            )
          : catalog;
      const filteredResults = results.filter(
        (product) => searchCategory === null || product.category.trim() === searchCategory.trim(),
      );
      setProductSearchResults(filteredResults);
      window.requestAnimationFrame(() => {
        const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
        document.getElementById("menu")?.scrollIntoView({ behavior, block: "start" });
      });
    } catch (error) {
      console.error("Could not search products from the hero banner:", error);
      setSearchError(copy.headerNav.search.error);
    } finally {
      setSearching(false);
    }
  }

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
      <ParticleField />

      <div className="mx-auto flex min-h-[520px] max-w-[1320px] flex-col justify-between px-5 pb-8 pt-12 sm:min-h-[560px] sm:px-8 sm:pt-14 lg:min-h-[620px] lg:px-12 lg:pt-16">
        <div className="hero-stage">
          <div className="hero-slide is-active grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div className="hero-copy">
              <div className="hero-heritage-eyebrow">
                <span className="hero-heritage-eyebrow__rule" aria-hidden="true" />
                {slide.badge}
              </div>
              <h1 className="hero-heritage-title">
                {slide.lineOne}
                <br />
                <span className={`hero-heritage-script ${language === "en" ? "script-accent" : ""}`}>{slide.lineTwo}</span>
              </h1>
              <p className="hero-heritage-description">{slide.body}</p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <a
                  href={slide.href === "whatsapp" ? whatsAppUrl(copy.whatsapp.heroOrder) : slide.href}
                  {...(slide.href === "whatsapp" ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="hero-heritage-primary inline-flex items-center gap-3 px-6 py-3.5 text-sm font-bold transition hover:-translate-y-0.5"
                >
                  {slide.cta}
                  <ArrowRight size={16} />
                </a>
                <a href="#how" className="hero-heritage-secondary inline-flex items-center gap-2 px-4 py-3 text-sm font-bold transition">
                  {copy.hero.seeHow} <ArrowDown size={14} />
                </a>
              </div>
            </div>
            <div className="hero-heritage-art" role="group" aria-label={copy.aria.carousel}>
              {imageSlides.map((image, index) => (
                <div
                  key={image.src}
                  className={`hero-heritage-art__slide ${index === activeImage ? "is-active" : ""}`}
                  role="img"
                  aria-label={image.alt}
                  aria-hidden={index !== activeImage}
                  style={{ backgroundImage: `url("${image.src}")` }}
                />
              ))}
              <span className="hero-heritage-art__seal" aria-hidden="true">{imageSlides[activeImage].alt}</span>
            </div>
          </div>
        </div>


        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8 lg:gap-12 m-8">
          <div className="flex items-center gap-4 sm:gap-8">

            <div className="flex items-center gap-2" role="tablist" aria-label={copy.aria.chooseBanner}>
              {imageSlides.map((image, index) => (
                <button
                  key={image.src}
                  type="button"
                  role="tab"
                  aria-selected={index === activeImage}
                  aria-label={`${copy.aria.showBanner} ${index + 1}`}
                  onClick={() => go(index)}
                >

                  {/* <span key={`${index}-${activeImage}`} className="hero-dot-fill" style={{ animationPlayState: paused ? "paused" : "running" }} /> */}
                </button>
              ))}
            </div>
             <Features/>
          </div>
          <div className="flex items-center gap-3  p-3 backdrop-blur-md sm:ml-auto">
              <div className="flex items-center gap-2">
              <button type="button" onClick={() => go(activeImage - 1)} aria-label={copy.aria.previousBanner} className="grid h-11 w-11 place-items-center rounded-full border border-white/40 bg-[#000000]/20 text-white backdrop-blur-sm transition hover:bg-[#ffffff] hover:text-[#4a2477]"><ChevronLeft size={18} /></button>
              <button type="button" onClick={() => go(activeImage + 1)} aria-label={copy.aria.nextBanner} className="grid h-11 w-11 place-items-center rounded-full border border-white/40 bg-[#000000]/20 text-white backdrop-blur-sm transition hover:bg-[#ffffff] hover:text-[#4a2477]"><ChevronRight size={18} /></button>
            </div>
          </div>
        </div>

        <form className="hero-banner-search" onSubmit={(event) => void searchMenu(event)} aria-busy={searching}>
          <div className="hero-banner-search__categories" role="group" aria-label={copy.headerNav.search.filterLabel}>
            {[null, ...searchCategories].map((category) => (
              <button
                key={category ?? "all"}
                type="button"
                aria-pressed={searchCategory === category}
                className={`hero-banner-search__category${searchCategory === category ? " is-active" : ""}`}
                onClick={() => setSearchCategory(category)}
              >
                {category === null ? copy.menu.allCategories : localizeProductText(category, language)}
              </button>
            ))}
          </div>
          <div className="hero-banner-search__row">
            <label className="hero-banner-search__input">
              <Search size={18} aria-hidden="true" />
              <span className="sr-only">{copy.headerNav.search.label}</span>
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder={copy.headerNav.search.placeholder}
              />
            </label>
            <button type="submit" className="hero-banner-search__submit" disabled={searching}>
              <Search size={16} aria-hidden="true" />
              {searching ? copy.headerNav.search.loading : copy.headerNav.search.submit}
            </button>
          </div>
          {searchError && <p className="hero-banner-search__error" role="alert">{searchError}</p>}
        </form>
      </div>
    </section>
  );
}

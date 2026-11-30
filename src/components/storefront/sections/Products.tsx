"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Check, Leaf, Minus, Plus, Snowflake } from "lucide-react";
import { advanceOrderHours, formatPrice, minimumOrderGrams } from "@/lib/catalog";
import { useStorefront } from "../context";
import { localizeProduct, localizeProductText } from "../i18n";
import { Reveal, resetTilt, tiltCard } from "../shared";
import { d } from "../utils";

const cuisineFilters = ["Avadhi"] as const;

export function Products() {
  const { t, language, catalog, catalogPreview, bag, updateBag, flyToBag, setDetailProduct } = useStorefront();
  const [activeCategory, setActiveCategory] = useState<string>("Avadhi");
  const [vegetarianOnly, setVegetarianOnly] = useState(false);
  const [frozenOnly, setFrozenOnly] = useState(false);

  const visibleProducts = useMemo(
    () =>
      catalog.filter(
        (product) =>
          (activeCategory === "Avadhi" || product.category === activeCategory) &&
          (!vegetarianOnly || product.vegetarian) &&
          (!frozenOnly || product.frozen),
      ),
    [activeCategory, catalog, frozenOnly, vegetarianOnly],
  );

  return (
    <section id="menu" className="scroll-mt-24 mx-auto max-w-[1320px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
      <Reveal className="mb-8 flex flex-col justify-between gap-5 md:mb-10 md:flex-row md:items-end">
        <div>
          <p className="eyebrow mb-3 flex items-center gap-2.5 text-[10px] font-bold uppercase tracking-[0.19em] text-[#712a82]">{t.menu.eyebrow}</p>
          <h2 className="serif max-w-xl text-4xl leading-[1.06] sm:text-5xl">{t.menu.browse}</h2>
          <p className="mt-4 max-w-lg text-sm leading-6 text-[#766b7d]">{t.menu.description}</p>
        </div>
      </Reveal>

      <Reveal delay={100} className="mb-7 flex flex-col gap-4 border-b border-[#e9e1ef] pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {cuisineFilters.map((category) => (
            <button
              type="button"
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`shrink-0 rounded-full px-4 py-2.5 text-xs font-bold transition duration-200 active:scale-95 ${
                activeCategory === category
                  ? "bg-[#35153b] text-white shadow-[0_6px_16px_rgba(53,21,59,0.25)]"
                  : "border border-[#e9e1ef] bg-[#fff] text-[#51465a] hover:-translate-y-0.5 hover:border-[#897b90]"
              }`}
            >
              {localizeProductText(category, language)}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setVegetarianOnly(!vegetarianOnly)}
            aria-pressed={vegetarianOnly}
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2.5 text-[11px] font-bold transition duration-200 active:scale-95 ${vegetarianOnly ? "border-[#71834f] bg-[#71834f] text-white" : "border-[#e9e1ef] text-[#51465a] hover:bg-white"}`}
          >
            <Leaf size={13} className={vegetarianOnly ? "anim-wiggle" : ""} /> {t.menu.veg}
          </button>
          <button
            type="button"
            onClick={() => setFrozenOnly(!frozenOnly)}
            aria-pressed={frozenOnly}
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2.5 text-[11px] font-bold transition duration-200 active:scale-95 ${frozenOnly ? "border-[#507a8a] bg-[#507a8a] text-white" : "border-[#e9e1ef] text-[#51465a] hover:bg-white"}`}
          >
            <Snowflake size={13} className={frozenOnly ? "animate-spin" : ""} style={{ animationDuration: "6s" }} /> {t.menu.frozen}
          </button>
        </div>
      </Reveal>

      {catalogPreview && (
        <p className="mb-5 rounded-xl border border-[#e9e1ef] bg-[#f8f4fa] px-4 py-3 text-[11px] leading-5 text-[#766b7d]">{t.menu.preview}</p>
      )}

      {visibleProducts.length === 0 ? (
        <div className="anim-pop-in rounded-3xl border border-dashed border-[#e1d4e7] py-16 text-center text-sm text-[#766b7d]">
          {t.menu.empty}{" "}
          <button
            type="button"
            className="font-bold text-[#712a82] underline underline-offset-2"
            onClick={() => { setVegetarianOnly(false); setFrozenOnly(false); setActiveCategory("Avadhi"); }}
          >
            {t.menu.clearFilters}
          </button>
        </div>
      ) : (
        <div key={`${activeCategory}-${vegetarianOnly}-${frozenOnly}`} className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {visibleProducts.map((product, index) => {
            const display = localizeProduct(product, language);
            return (
              <div key={product.id} style={d((index % 8) * 70)} className="anim-card-in h-full">
                <article onMouseMove={tiltCard} onMouseLeave={resetTilt} className="glow-card tilt-card group h-full overflow-hidden rounded-[23px] border border-[#e9e1ef] bg-[#fff] transition duration-300 hover:-translate-y-1.5">
                  <div className="img-skeleton relative aspect-[1.16/1] overflow-hidden">
                    <div
                      className="food-photo absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-110"
                      style={{ backgroundImage: `url('${product.image}')`, backgroundPosition: product.imagePosition || "center" }}
                      role="img"
                      aria-label={`${display.name} ${language === "hi" ? "का व्यंजन" : "dish"}`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent opacity-70" />
                    <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-1.5">
                      {display.badge && <span className="rounded-full bg-[#fff]/95 px-2.5 py-1.5 text-[9px] font-bold text-[#51465a]">{display.badge}</span>}
                      {product.frozen && <span className="rounded-full bg-[#edf6f6] px-2.5 py-1.5 text-[9px] font-bold text-[#3d7482]">{t.menu.frozenTag}</span>}
                    </div>
                    <span className="absolute bottom-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1.5 text-[9px] font-bold text-[#51465a]">
                      <span className={`h-2 w-2 rounded-[2px] border ${product.vegetarian ? "border-[#598647]" : "border-[#b14b3f]"}`}>
                        <span className={`m-[2px] block h-1 w-1 rounded-full ${product.vegetarian ? "bg-[#598647]" : "bg-[#b14b3f]"}`} />
                      </span>
                      {product.vegetarian ? t.menu.vegetarian : t.menu.nonVegetarian}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDetailProduct(product)}
                      className="absolute bottom-3 right-3 grid h-9 w-9 translate-y-2 place-items-center rounded-full bg-white/95 text-[#35153b] opacity-0 shadow transition duration-300 hover:rotate-45 focus:translate-y-0 focus:opacity-100 group-hover:translate-y-0 group-hover:opacity-100"
                      aria-label={`${t.menu.moreAbout} ${display.name}`}
                    >
                      <ArrowUpRight size={16} />
                    </button>
                  </div>
                  <div className="p-4">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-[9px] font-bold uppercase tracking-[0.13em] text-[#897b90]">{display.cuisine}</span>
                      <span className="text-[10px] text-[#766b7d]">{product.pack}</span>
                    </div>
                    <button type="button" onClick={() => setDetailProduct(product)} className="text-left">
                      <h3 className="serif text-[21px] leading-tight text-[#35153b] transition-colors group-hover:text-[#712a82]">{display.name}</h3>
                    </button>
                    <p className="mt-2 min-h-[39px] text-[11px] leading-[1.65] text-[#766b7d]">{display.description}</p>
                    <div className="mt-4 flex items-center justify-between border-t border-[#e9e1ef] pt-3.5">
                      <p className="text-sm font-extrabold text-[#35153b]">{formatPrice(product.price)} <span className="text-[10px] font-medium text-[#766b7d]">/ {product.pack}</span></p>
                      {bag[product.id] ? (
                        <span className="anim-pop-in flex items-center gap-2 rounded-full bg-[#f8f4fa] px-1.5 py-1">
                          <button type="button" onClick={() => updateBag(product.id, -1)} className="grid h-6 w-6 place-items-center rounded-full bg-white transition active:scale-75" aria-label={`${t.menu.removeOne} ${display.name}`}><Minus size={12} /></button>
                          <span key={bag[product.id]} className="anim-bump min-w-[12px] text-center text-xs font-bold">{bag[product.id]}</span>
                          <button type="button" onClick={(e) => { flyToBag(e.currentTarget); updateBag(product.id, 1); }} className="grid h-6 w-6 place-items-center rounded-full bg-[#712a82] text-white transition active:scale-75" aria-label={`${t.menu.addOne} ${display.name}`}><Plus size={12} /></button>
                        </span>
                      ) : (
                        <button type="button" onClick={(e) => { flyToBag(e.currentTarget); updateBag(product.id, 1); }} className="grid h-8 w-8 place-items-center rounded-full border border-[#e1d4e7] text-[#35153b] transition duration-200 hover:rotate-90 hover:scale-110 hover:border-[#712a82] hover:bg-[#712a82] hover:text-white active:scale-90" aria-label={`${t.menu.addToBag} ${display.name}`}>
                          <Plus size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-8 flex flex-col items-start justify-between gap-3 rounded-2xl bg-[#efeadb] px-5 py-4 sm:flex-row sm:items-center sm:px-6">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-[#78834d]"><Check size={16} /></span>
          <p className="text-xs leading-5 text-[#5f5c52]">
            <span className="font-bold text-[#333229]">{t.menu.headsUp}</span>{" "}
            {t.menu.minimum} {minimumOrderGrams / 1000} kg · {t.menu.orderAhead} {advanceOrderHours} {t.promo.hoursAhead}.
          </p>
        </div>
        <span className="shrink-0 text-[10px] font-semibold text-[#6d6a61]">{t.menu.pricesInInr}</span>
      </div>
    </section>
  );
}

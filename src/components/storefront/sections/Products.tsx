"use client";

import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowUpRight, Minus, Plus, Star } from "lucide-react";
import { formatPrice } from "@/lib/catalog";
import { useStorefront } from "../context";
import { localizeProduct, localizeProductText } from "../i18n";
import { Reveal, resetTilt, tiltCard } from "../shared";
import { d } from "../utils";
import "./products-card.css";

type Diet = "veg" | "nonveg" | null;

const VEG_COLOR = "#1f9d55";
const NON_VEG_COLOR = "#c0392b";

// Veg / non-veg mark (square with a dot, like the FSSAI symbol)
function DietMark({ vegetarian, size = 16 }: { vegetarian: boolean; size?: number }) {
  const color = vegetarian ? VEG_COLOR : NON_VEG_COLOR;
  return (
    <span
      aria-hidden="true"
      className="inline-grid shrink-0 place-items-center rounded-[3px] bg-white"
      style={{ width: size, height: size, border: `1.5px solid ${color}` }}
    >
      <span className="rounded-full" style={{ width: size * 0.45, height: size * 0.45, background: color }} />
    </span>
  );
}

function parseGrams(pack: string): number {
  const m = pack.toLowerCase().match(/([\d.]+)\s*(kg|gm|g|gram|grams)?/);
  if (!m) return 0;
  const n = parseFloat(m[1]);
  return m[2] === "kg" ? n * 1000 : n;
}

const formatGrams = (g: number) => (g >= 1000 ? `${g / 1000} kg` : `${g} gm`);

// Pack sizes offered for a product: its own pack, plus 1 kg if it divides evenly
function packOptions(pack: string): number[] {
  const base = parseGrams(pack);
  if (!base) return [];
  return base < 1000 && 1000 % base === 0 ? [base, 1000] : [base];
}

export function Products() {
  const {
    t, language, catalog, categories: configuredCategories, categoryLabels, catalogLoading, catalogError, productSearchResults, setProductSearchResults,
    bag, updateBag, flyToBag,
  } = useStorefront();
  const [filterState, setFilterState] = useState<{
    sourceKey: string;
    category: string | null;
    diet: Diet;
  }>({ sourceKey: "catalog", category: null, diet: null });
  const [productsPerTwoRows, setProductsPerTwoRows] = useState(8);
  const [expandedProductListKey, setExpandedProductListKey] = useState<string | null>(null);
  const [selectedGrams, setSelectedGrams] = useState<Record<string, number>>({});

  const productSourceKey = productSearchResults?.map((product) => product.id).join(",") ?? "catalog";
  const filtersMatchSource = filterState.sourceKey === productSourceKey;
  const firstResultCategory = productSearchResults?.[0]?.category.trim() ?? null;
  const inferredCategory =
    firstResultCategory !== null &&
    productSearchResults?.every((product) => product.category.trim() === firstResultCategory)
      ? firstResultCategory
      : null;
  const activeCategory = filtersMatchSource ? filterState.category : inferredCategory;
  const diet = filtersMatchSource ? filterState.diet : null;
  const vegetarianOnly = diet === "veg";
  const nonVegetarianOnly = diet === "nonveg";

  const categories = useMemo(
    () => {
      const productCategories = new Set(catalog.map((product) => product.category.trim()));
      return [...new Set(configuredCategories.map((category) => category.trim()))]
        .filter((category) => category && productCategories.has(category));
    },
    [catalog, configuredCategories],
  );

  const visibleProducts = useMemo(
    () => {
      const source = productSearchResults ?? catalog;
      return source.filter(
        (product) =>
          (activeCategory === null || product.category.trim() === activeCategory) &&
          (diet === null || (diet === "veg" ? product.vegetarian : !product.vegetarian)),
      );
    },
    [activeCategory, catalog, diet, productSearchResults],
  );

  const productListKey = [
    activeCategory ?? "all",
    diet ?? "all",
    productSourceKey,
  ].join(":");
  const showAllProducts = expandedProductListKey === productListKey;
  const displayedProducts = showAllProducts
    ? visibleProducts
    : visibleProducts.slice(0, productsPerTwoRows);

  useEffect(() => {
    const updateProductsPerTwoRows = () => {
      setProductsPerTwoRows(window.innerWidth >= 1024 ? 8 : window.innerWidth >= 640 ? 4 : 2);
    };

    updateProductsPerTwoRows();
    window.addEventListener("resize", updateProductsPerTwoRows);
    return () => window.removeEventListener("resize", updateProductsPerTwoRows);
  }, []);

  return (
    <section id="menu" className="heritage-menu-section scroll-mt-24 mx-auto max-w-[1320px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
      <Reveal className="awadhi-menu-header mb-8 grid gap-6 md:mb-10 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
        <div>
          <p className="eyebrow mb-3 flex items-center gap-2.5 text-[10px] font-bold uppercase tracking-[0.19em] text-[#ff934f]">{t.menu.eyebrow}</p>
          <h2 className="serif max-w-xl text-4xl leading-[1.06] sm:text-5xl">{t.menu.browse}</h2>
          <p className="mt-4 max-w-lg text-sm leading-6 text-[#766b7d]">{t.menu.description}</p>
        </div>

        <div className="awadhi-menu-filters grid gap-4 md:justify-items-end">
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {[null, ...categories].map((category) => (
              <button
                type="button"
                key={category ?? "all"}
                onClick={() => {
                  setProductSearchResults(null);
                  setFilterState({
                    sourceKey: "catalog",
                    category,
                    diet: filtersMatchSource ? diet : null,
                  });
                }}
                className={`shrink-0 rounded-full px-4 py-2.5 text-xs font-bold transition duration-200 active:scale-95 ${
                  activeCategory === category
                    ? "bg-[#0e7490] text-white shadow-[0_6px_16px_rgba(14,116,144,0.25)]"
                    : "border border-[#cbdce1] bg-[#fff] text-[#36525b] hover:-translate-y-0.5 hover:border-[#0e7490]"
                }`}
              >
                {category === null ? t.menu.allCategories : categoryLabels[category] ?? localizeProductText(category, language)}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 justify-items-start gap-2" role="group" aria-label="Filter by food type">
            <button
              type="button"
              onClick={() => setFilterState({
                sourceKey: productSourceKey,
                category: activeCategory,
                diet: diet === "veg" ? null : "veg",
              })}
              aria-pressed={vegetarianOnly}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2.5 text-[11px] font-bold transition duration-200 active:scale-95 ${
                vegetarianOnly ? "border-[#1f9d55] bg-[#e8f6ee] text-[#14693a]" : "border-[#cbdce1] bg-white text-[#36525b] hover:bg-[#f2fbf8]"
              }`}
            >
              <DietMark vegetarian size={14} /> {t.menu.veg}
            </button>
            <button
              type="button"
              onClick={() => setFilterState({
                sourceKey: productSourceKey,
                category: activeCategory,
                diet: diet === "nonveg" ? null : "nonveg",
              })}
              aria-pressed={nonVegetarianOnly}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2.5 text-[11px] font-bold transition duration-200 active:scale-95 ${
                nonVegetarianOnly ? "border-[#c0392b] bg-[#fdeceb] text-[#8f2418]" : "border-[#cbdce1] bg-white text-[#36525b] hover:bg-[#fff5f2]"
              }`}
            >
              <DietMark vegetarian={false} size={14} /> {t.menu.nonVegetarian}
            </button>
          </div>
        </div>
      </Reveal>

      {catalogError && catalog.length > 0 && (
        <p role="status" className="mb-5 rounded-xl border border-[#e9e1ef] bg-[#f8f4fa] px-4 py-3 text-[11px] leading-5 text-[#766b7d]">{t.menu.error}</p>
      )}

      {productSearchResults !== null && (
        <div className="mb-5 flex items-center justify-between gap-4 rounded-xl border border-[#c6a15b]/40 bg-[#fbf6e8] px-4 py-3">
          <p className="text-xs font-semibold text-[#5b3b32]">{t.headerNav.search.resultsInMenu}</p>
          <button
            type="button"
            className="shrink-0 text-xs font-bold text-[#0e7490] underline underline-offset-2"
            onClick={() => {
              setProductSearchResults(null);
              setFilterState({ sourceKey: "catalog", category: null, diet: null });
            }}
          >
            {t.headerNav.search.showAll}
          </button>
        </div>
      )}

      {catalogLoading && catalog.length === 0 ? (
        <div role="status" className="rounded-3xl border border-dashed border-[#e1d4e7] py-16 text-center text-sm text-[#766b7d]">{t.menu.loading}</div>
      ) : catalogError && catalog.length === 0 ? (
        <div role="alert" className="rounded-3xl border border-dashed border-[#e1d4e7] py-16 text-center text-sm text-[#766b7d]">{t.menu.error}</div>
      ) : visibleProducts.length === 0 ? (
        <div className="anim-pop-in rounded-3xl border border-dashed border-[#e1d4e7] py-16 text-center text-sm text-[#766b7d]">
          {catalog.length === 0 ? t.menu.noProducts : t.menu.empty}{" "}
          {catalog.length > 0 && (
            <button
              type="button"
              className="font-bold text-[#0e7490] underline underline-offset-2"
              onClick={() => {
                setProductSearchResults(null);
                setFilterState({ sourceKey: "catalog", category: null, diet: null });
              }}
            >
              {t.menu.clearFilters}
            </button>
          )}
        </div>
      ) : (
        <div id="menu-product-grid" key={`${activeCategory}-${diet}`} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {displayedProducts.map((product, index) => {
            const display = localizeProduct(product, language, categoryLabels[product.category]);
            const productHref = `/products/${encodeURIComponent(product.id)}`;

            const baseGrams = parseGrams(product.pack);
            const options = packOptions(product.pack);
            const grams = selectedGrams[product.id] ?? baseGrams;
            const multiplier = baseGrams ? Math.max(1, Math.round(grams / baseGrams)) : 1;
            const inBag = bag[product.id] ?? 0;
            const dietStyle = { "--diet": product.vegetarian ? VEG_COLOR : NON_VEG_COLOR } as CSSProperties;

            return (
              <div key={product.id} style={d((index % 8) * 70)} className="anim-card-in h-full">
                <article
                  onMouseMove={tiltCard}
                  onMouseLeave={resetTilt}
                  style={dietStyle}
                  className="pcard tilt-card group"
                >
                  <div className="pcard__art">
                    <Link
                      href={productHref}
                      className="pcard__photo"
                      style={{ backgroundImage: `url('${product.image}')` }}
                      aria-label={`${display.name} ${language === "hi" ? "का व्यंजन" : "dish"}`}
                    />

                    {display.badge && <span className="pcard__ribbon">{display.badge}</span>}
                    {product.frozen && <span className="pcard__frozen">{t.menu.frozenTag}</span>}
                    <Link
                      href={productHref}
                      className="pcard__open"
                      aria-label={`${t.menu.moreAbout} ${display.name}`}
                    >
                      <ArrowUpRight size={14} />
                    </Link>
                  </div>

                  <div className="pcard__body">
                    <div className="pcard__meta">
                      <DietMark vegetarian={product.vegetarian} size={14} />
                      <span className="pcard__cuisine">{display.cuisine}</span>
                      <span className="sr-only">{product.vegetarian ? t.menu.vegetarian : t.menu.nonVegetarian}</span>
                      {(product.ratingCount ?? 0) > 0 && (
                        <span className="pcard__rating">
                          <Star size={12} fill="currentColor" />
                          {product.ratingAverage?.toFixed(1) ?? "0.0"}
                          <small>({product.ratingCount})</small>
                        </span>
                      )}
                    </div>

                    <Link href={productHref}>
                      <h5 className="pcard__title serif">{display.name}</h5>
                    </Link>

                    {/* Pack size selector (500 gm / 1 kg) */}
                    {options.length > 1 && (
                      <div role="radiogroup" aria-label="Pack size" className="pcard__packs">
                        {options.map((g) => {
                          const active = g === grams;
                          return (
                            <button
                              key={g}
                              type="button"
                              role="radio"
                              aria-checked={active}
                              onClick={() => setSelectedGrams((s) => ({ ...s, [product.id]: g }))}
                              className={`pcard__pack${active ? " is-active" : ""}`}
                            >
                              <b>{formatPrice(product.price * (g / baseGrams))}</b>
                              <small>{formatGrams(g)}</small>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <div className="pcard__footer">
                      {options.length <= 1 && (
                        <p className="pcard__price">
                          {formatPrice(product.price)} <span>/ {product.pack}</span>
                        </p>
                      )}

                      {inBag ? (
                        <span className="pcard__qty anim-pop-in">
                          <button type="button" onClick={() => updateBag(product.id, -1)} aria-label={`${t.menu.removeOne} ${display.name}`}>
                            <Minus size={12} />
                          </button>
                          <span key={inBag} className="anim-bump">
                            {baseGrams ? formatGrams(inBag * baseGrams) : inBag}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => { flyToBag(e.currentTarget); updateBag(product.id, 1); }}
                            aria-label={`${t.menu.addOne} ${display.name}`}
                          >
                            <Plus size={12} />
                          </button>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => { flyToBag(e.currentTarget); updateBag(product.id, multiplier); }}
                          className="pcard__add"
                          aria-label={`${t.menu.addToBag} ${display.name}`}
                        >
                          ADD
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

      {visibleProducts.length > productsPerTwoRows && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            aria-expanded={showAllProducts}
            aria-controls="menu-product-grid"
            onClick={() => setExpandedProductListKey(showAllProducts ? null : productListKey)}
            className="rounded-full border border-[#ffb24d] bg-[#0e7490] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#155e75] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e7490]"
          >
            {showAllProducts ? t.menu.viewLess : t.menu.viewMore}
          </button>
        </div>
      )}
    </section>
  );
}
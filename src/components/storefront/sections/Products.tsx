"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Leaf, Minus, Plus, Star, Utensils } from "lucide-react";
import { formatPrice } from "@/lib/catalog";
import { useStorefront } from "../context";
import { localizeProduct, localizeProductText } from "../i18n";
import { Reveal, resetTilt, tiltCard } from "../shared";
import { d } from "../utils";

type Diet = "veg" | "nonveg" | null;

export function Products() {
  const {
    t, language, catalog, categories: configuredCategories, catalogLoading, catalogError, productSearchResults, setProductSearchResults,
    bag, updateBag, flyToBag,
  } = useStorefront();
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [diet, setDiet] = useState<Diet>(null);
  const [productsPerTwoRows, setProductsPerTwoRows] = useState(8);
  const [expandedProductListKey, setExpandedProductListKey] = useState<string | null>(null);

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
          (productSearchResults !== null || activeCategory === null || product.category.trim() === activeCategory) &&
          (productSearchResults !== null || diet === null || (diet === "veg" ? product.vegetarian : !product.vegetarian)),
      );
    },
    [activeCategory, catalog, diet, productSearchResults],
  );
  const productListKey = [
    activeCategory ?? "all",
    diet ?? "all",
    productSearchResults?.map((product) => product.id).join(",") ?? "catalog",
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
          <p className="eyebrow mb-3 flex items-center gap-2.5 text-[10px] font-bold uppercase tracking-[0.19em] text-[#712a82]">{t.menu.eyebrow}</p>
          <h2 className="serif max-w-xl text-4xl leading-[1.06] sm:text-5xl">{t.menu.browse}</h2>
          <p className="mt-4 max-w-lg text-sm leading-6 text-[#766b7d]">{t.menu.description}</p>
        </div>

        <div className="awadhi-menu-filters grid gap-4 md:justify-items-end">
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {[null, ...categories].map((category) => (
              <button
                type="button"
                key={category ?? "all"}
                onClick={() => setActiveCategory(category)}
                className={`shrink-0 rounded-full px-4 py-2.5 text-xs font-bold transition duration-200 active:scale-95 ${
                  activeCategory === category
                    ? "bg-[#35153b] text-white shadow-[0_6px_16px_rgba(53,21,59,0.25)]"
                    : "border border-[#e9e1ef] bg-[#fff] text-[#51465a] hover:-translate-y-0.5 hover:border-[#897b90]"
                }`}
              >
                {category === null ? t.menu.allCategories : localizeProductText(category, language)}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setDiet(diet === "veg" ? null : "veg")}
              aria-pressed={vegetarianOnly}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2.5 text-[11px] font-bold transition duration-200 active:scale-95 ${vegetarianOnly ? "border-[#71834f] bg-[#71834f] text-white" : "border-[#e9e1ef] text-[#51465a] hover:bg-white"}`}
            >
              <Leaf size={13} className={vegetarianOnly ? "anim-wiggle" : ""} /> {t.menu.veg}
            </button>
            <button
              type="button"
              onClick={() => setDiet(diet === "nonveg" ? null : "nonveg")}
              aria-pressed={nonVegetarianOnly}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2.5 text-[11px] font-bold transition duration-200 active:scale-95 ${nonVegetarianOnly ? "border-[#a44939] bg-[#a44939] text-white" : "border-[#e9e1ef] text-[#51465a] hover:bg-white"}`}
            >
              <Utensils size={13} /> {t.menu.nonVegetarian}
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
            className="shrink-0 text-xs font-bold text-[#712a82] underline underline-offset-2"
            onClick={() => {
              setProductSearchResults(null);
              setActiveCategory(null);
              setDiet(null);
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
              className="font-bold text-[#712a82] underline underline-offset-2"
              onClick={() => { setProductSearchResults(null); setDiet(null); setActiveCategory(null); }}
            >
              {t.menu.clearFilters}
            </button>
          )}
        </div>
      ) : (
        <div id="menu-product-grid" key={`${activeCategory}-${diet}`} className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {displayedProducts.map((product, index) => {
            const display = localizeProduct(product, language);
            const productHref = `/products/${encodeURIComponent(product.id)}`;
            return (
              <div key={product.id} style={d((index % 8) * 70)} className="anim-card-in h-full">
                <article onMouseMove={tiltCard} onMouseLeave={resetTilt} className="heritage-product-card tilt-card group h-full overflow-hidden transition duration-300 hover:-translate-y-1">
                  <div className="heritage-product-art">
                    <Link
                      href={productHref}
                      className="heritage-product-photo food-photo transition-transform duration-700 ease-out group-hover:scale-105"
                      style={{ backgroundImage: `url('${product.image}')`, backgroundPosition: product.imagePosition || "center" }}
                      aria-label={`${display.name} ${language === "hi" ? "का व्यंजन" : "dish"}`}
                    />

                    {display.badge && <span className="heritage-product-ribbon">{display.badge}</span>}
                    {product.frozen && <span className="heritage-product-frozen">{t.menu.frozenTag}</span>}
                    <Link
                      href={productHref}
                      className="heritage-product-details"
                      aria-label={`${t.menu.moreAbout} ${display.name}`}
                    >
                      <ArrowUpRight size={16} />
                    </Link>
                  </div>
                  <div className="heritage-product-content">
                    <div className="heritage-product-meta">
                      <span className={`heritage-product-diet ${product.vegetarian ? "is-vegetarian" : "is-non-vegetarian"}`} aria-hidden="true">▲</span>
                      <span>{display.cuisine}</span>
                      <span aria-hidden="true">·</span>
                      <span>{product.pack}</span>
                      <span className="sr-only">{product.vegetarian ? t.menu.vegetarian : t.menu.nonVegetarian}</span>
                    </div>
                    <Link href={productHref} className="text-left">
                      <h3 className="heritage-product-title">{display.name}</h3>
                    </Link>
                    <p className="heritage-product-description">{display.description}</p>
                    {(product.ratingCount ?? 0) > 0 && (
                      <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-[#7b5c21]">
                        <Star size={14} fill="currentColor" />
                        <span>{product.ratingAverage?.toFixed(1) ?? "0.0"}</span>
                        <span className="font-normal text-[#766b7d]">({product.ratingCount})</span>
                      </p>
                    )}
                    <div className="heritage-product-footer">
                      <p className="heritage-product-price">{formatPrice(product.price)} <span>/ {product.pack}</span></p>
                      {bag[product.id] ? (
                        <span className="heritage-product-quantity anim-pop-in">
                          <button type="button" onClick={() => updateBag(product.id, -1)} aria-label={`${t.menu.removeOne} ${display.name}`}><Minus size={13} /></button>
                          <span key={bag[product.id]} className="anim-bump">{bag[product.id]}</span>
                          <button type="button" onClick={(e) => { flyToBag(e.currentTarget); updateBag(product.id, 1); }} aria-label={`${t.menu.addOne} ${display.name}`}><Plus size={13} /></button>
                        </span>
                      ) : (
                        <button type="button" onClick={(e) => { flyToBag(e.currentTarget); updateBag(product.id, 1); }} className="heritage-product-add" aria-label={`${t.menu.addToBag} ${display.name}`}>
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
            className="rounded-full border border-[#c6a15b] bg-[#35153b] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#4b2053] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#712a82]"
          >
            {showAllProducts ? t.menu.viewLess : t.menu.viewMore}
          </button>
        </div>
      )}
    </section>
  );
}
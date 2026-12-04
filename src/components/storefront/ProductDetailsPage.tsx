"use client";

import Link from "next/link";
import { ArrowLeft, Minus, Plus, ShoppingBag } from "lucide-react";
import { formatPrice, products as defaultProducts } from "@/lib/catalog";
import { useStorefront } from "./context";
import { localizeProduct } from "./i18n";
import { ProductGallery } from "./ProductGallery";

export function ProductDetailsPage({ productId }: { productId: string }) {
  const {
    t, language, catalog, categoryLabels, catalogLoading, catalogError, bag, updateBag, flyToBag,
  } = useStorefront();
  const product = catalog.find((item) => item.id === productId);

  if (!product) {
    return (
      <main className="mx-auto min-h-[60vh] max-w-[1320px] px-5 py-12 sm:px-8 lg:px-12">
        <p role={catalogError && !catalogLoading ? "alert" : "status"} className="mb-5 text-center text-sm text-[#766b7d]">
          {catalogLoading ? t.menu.loading : catalogError ? t.menu.error : t.productDetails.productNotFound}
        </p>
        <div className="text-center">
          <Link href="/products" className="inline-flex items-center gap-2 font-bold text-[#087e8b] underline underline-offset-4">
            <ArrowLeft size={16} /> {t.productDetails.backToProducts}
          </Link>
        </div>
      </main>
    );
  }

  const display = localizeProduct(product, language, categoryLabels[product.category]);
  const quantity = bag[product.id] ?? 0;
  const ingredientText = display.ingredients?.trim().toLowerCase();
  const storageText = display.storageInstructions?.trim().toLowerCase();
  const storageInstructions =
    ingredientText && storageText && ingredientText === storageText
      ? defaultProducts.find((item) => item.id === product.id)?.storageInstructions
      : display.storageInstructions;

  return (
    <main className="mx-auto max-w-[1320px] px-5 py-8 sm:px-8 sm:py-12 lg:px-12 lg:py-16">
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-sm text-[#766b7d]" aria-label={t.productDetails.backToProducts}>
        <Link href="/products" className="inline-flex items-center gap-2 font-semibold text-[#087e8b] hover:underline">
          <ArrowLeft size={15} /> {t.productDetails.backToProducts}
        </Link>
        <span aria-hidden="true">/</span>
        <span>{display.category}</span>
        <span aria-hidden="true">/</span>
        <span className="text-[#17364b]">{display.name}</span>
      </nav>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-8">
        <div className="overflow-hidden rounded-2xl border border-[#cbdce1] bg-white shadow-sm">
          <ProductGallery key={product.id} product={display} />
        </div>

        <section className="flex flex-col rounded-2xl border border-[#cbdce1] bg-white p-6 shadow-sm sm:p-8" aria-labelledby="product-title">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#087e8b]">
            {display.cuisine} · {display.category}
          </p>
          <h1 id="product-title" className="serif mt-3 text-2xl leading-tight text-[#17364b] sm:text-3xl">
            {display.name}
          </h1>
          {display.badge && (
            <span className="mt-4 w-fit rounded-full bg-[#f6dc9a]/45 px-3 py-1 text-xs font-bold text-[#5b3b32]">
              {display.badge}
            </span>
          )}
          <p className="mt-5 text-sm leading-7 text-[#665b61]">{display.description}</p>

          <div className="my-6 border-y border-[#d5e0e0] py-5">
            <p className="text-3xl font-bold text-[#17364b]">
              {formatPrice(display.price)}
              <span className="ml-2 text-sm font-medium text-[#766b7d]">/ {display.pack}</span>
            </p>
          </div>

          <dl className="grid gap-3 text-sm text-[#36525b]">
            <div className="flex flex-wrap gap-2">
              <dt className="font-bold text-[#17364b]">{t.productDetails.foodType}</dt>
              <dd>{display.vegetarian ? t.productDetails.vegetarian : t.productDetails.nonVegetarian}</dd>
            </div>
            <div className="flex flex-wrap gap-2">
              <dt className="font-bold text-[#17364b]">{t.productDetails.storage}</dt>
              <dd>{display.frozen ? t.productDetails.keepFrozen : t.productDetails.fresh}</dd>
            </div>
            <div className="flex flex-wrap gap-2">
              <dt className="font-bold text-[#17364b]">{t.productDetails.pack}</dt>
              <dd>{display.pack}</dd>
            </div>
          </dl>

          <div className="mt-auto flex flex-wrap items-center gap-3 pt-8">
            <button
              type="button"
              onClick={(event) => {
                flyToBag(event.currentTarget);
                updateBag(product.id, 1);
              }}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#087e8b] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#155e75] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087e8b]"
            >
              <ShoppingBag size={17} /> {t.productDetails.addToBag}
            </button>
            {quantity > 0 && (
              <div role="group" className="inline-flex min-h-12 items-center gap-4 rounded-full border border-[#cbdce1] px-3" aria-label={`${display.name}, ${quantity} ${t.bag.items}`}>
                <button type="button" onClick={() => updateBag(product.id, -1)} aria-label={`${t.menu.removeOne} ${display.name}`} className="grid h-8 w-8 place-items-center rounded-full hover:bg-[#f5efeb]">
                  <Minus size={15} />
                </button>
                <span className="min-w-4 text-center font-bold">{quantity}</span>
                <button
                  type="button"
                  onClick={(event) => {
                    flyToBag(event.currentTarget);
                    updateBag(product.id, 1);
                  }}
                  aria-label={`${t.menu.addOne} ${display.name}`}
                  className="grid h-8 w-8 place-items-center rounded-full hover:bg-[#f5efeb]"
                >
                  <Plus size={15} />
                </button>
              </div>
            )}
          </div>
        </section>
      </div>

      <section className="mt-6 grid gap-6 rounded-2xl border border-[#cbdce1] bg-white p-6 shadow-sm sm:p-8 md:grid-cols-2" aria-label={display.name}>
        {storageInstructions && (
          <div>
            <h2 className="font-bold text-[#17364b]">{t.productDetails.storageInstructions}</h2>
            <p className="mt-2 text-sm leading-7 text-[#665b61]">{storageInstructions}</p>
          </div>
        )}
        {display.allergenAdvice && (
          <div>
            <h2 className="font-bold text-[#17364b]">{t.productDetails.allergenAdvice}</h2>
            <p className="mt-2 text-sm leading-7 text-[#665b61]">{display.allergenAdvice}</p>
          </div>
        )}
        {display.nutrition ? (
          <div>
            <h2 className="font-bold text-[#17364b]">{t.productDetails.nutrition}</h2>
            <p className="mt-2 text-sm leading-7 text-[#665b61]">
              {display.nutrition.caloriesKcal} {t.productDetails.calories} · {display.nutrition.proteinGrams} {t.productDetails.protein} · {display.nutrition.carbohydratesGrams} {t.productDetails.carbohydrates} · {display.nutrition.fatGrams} {t.productDetails.fat}
            </p>
          </div>
        ) : (
          <p className="text-sm leading-7 text-[#766b7d]">{t.productDetails.nutritionNote}</p>
        )}
      </section>

    </main>
  );
}

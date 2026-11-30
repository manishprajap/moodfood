"use client";

import { Plus, X } from "lucide-react";
import { formatPrice } from "@/lib/catalog";
import { useStorefront } from "./context";
import { localizeProduct } from "./i18n";
import { d } from "./utils";

export function ProductDialog() {
  const { t, language, detailProduct, setDetailProduct, updateBag, setBagOpen } = useStorefront();
  if (!detailProduct) return null;
  const p = localizeProduct(detailProduct, language);

  return (
    <div className="anim-fade-in fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-[#35153b]/55 p-4 backdrop-blur-[2px]" role="dialog" aria-modal="true" aria-labelledby="product-dialog-title">
      <div className="anim-pop-in relative my-auto grid w-full max-w-[720px] overflow-hidden rounded-[24px] bg-[#fff] shadow-2xl sm:grid-cols-2">
        <button type="button" onClick={() => setDetailProduct(null)} aria-label={t.aria.closeProduct} className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/90 transition hover:rotate-90"><X size={17} /></button>
        <div className="food-photo anim-kenburns min-h-[230px] bg-[#f2eaf5] sm:min-h-[380px]" style={{ backgroundImage: `url('${p.image}')` }} />
        <div className="flex flex-col p-6 sm:p-8">
          <span className="anim-fade-up text-[10px] font-bold uppercase tracking-[0.15em] text-[#712a82]" style={d(100)}>{p.cuisine} · {p.category}</span>
          <h2 id="product-dialog-title" className="serif anim-fade-up mt-3 text-3xl" style={d(180)}>{p.name}</h2>
          <p className="anim-fade-up mt-3 text-sm leading-6 text-[#766b7d]" style={d(260)}>{p.description}</p>
          <div className="anim-fade-up mt-5 grid gap-2 rounded-xl bg-[#f9f6fb] p-4 text-xs text-[#51465a]" style={d(340)}>
            <p><span className="font-bold text-[#35153b]">{t.productDetails.foodType}</span> {p.vegetarian ? t.productDetails.vegetarian : t.productDetails.nonVegetarian}</p>
            <p><span className="font-bold text-[#35153b]">{t.productDetails.storage}</span> {p.frozen ? t.productDetails.keepFrozen : t.productDetails.fresh}</p>
            <p><span className="font-bold text-[#35153b]">{t.productDetails.pack}</span> {p.pack}</p>
            {p.ingredients && <p><span className="font-bold text-[#35153b]">{t.productDetails.ingredients}</span> {p.ingredients}</p>}
            {p.nutrition ? (
              <p><span className="font-bold text-[#35153b]">{t.productDetails.nutrition}</span> {p.nutrition.caloriesKcal} {t.productDetails.calories} · {p.nutrition.proteinGrams} {t.productDetails.protein} · {p.nutrition.carbohydratesGrams} {t.productDetails.carbohydrates} · {p.nutrition.fatGrams} {t.productDetails.fat}</p>
            ) : (
              <p className="pt-1 text-[10px] leading-4 text-[#766b7d]">{t.productDetails.nutritionNote}</p>
            )}
          </div>
          <div className="mt-auto flex items-center justify-between gap-3 pt-6">
            <span className="text-lg font-extrabold">{formatPrice(p.price)} <span className="text-[10px] font-medium text-[#766b7d]">/ {p.pack}</span></span>
            <button type="button" onClick={() => { updateBag(p.id, 1); setDetailProduct(null); setBagOpen(true); }} className="btn-shine inline-flex items-center gap-2 rounded-full bg-[#712a82] px-4 py-3 text-xs font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#54205c] active:scale-95"><Plus size={14} /> {t.productDetails.addToBag}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

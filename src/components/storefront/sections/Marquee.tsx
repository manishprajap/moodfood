"use client";

import { useStorefront } from "../context";
import { localizeProduct } from "../i18n";

/** Scrolling strip of dish names, built from the products API. */
export function Marquee() {
  const { t, language, catalog } = useStorefront();
  const names = catalog.map((product) => localizeProduct(product, language).name);
  return (
    <div id="mq" className="menu-marquee" data-language={language} role="region" aria-label={t.aria.featuredDishes}>
      <p className="sr-only">{names.join(", ")}</p>
      <div className="menu-marquee__track" style={{ animation: "menu-marquee-scroll 28s linear infinite" }} aria-hidden="true">
        {[0, 1].map((group) => (
          <div className="menu-marquee__group" key={group}>
            {catalog.map((product, i) => (
              <span className="menu-marquee__item" key={product.id}>
                {names[i]}
                <span className="menu-marquee__separator">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useStorefront } from "../context";
import { HeritageArchitecture, Reveal } from "../shared";

export function Cuisines() {
  const { t } = useStorefront();
  return (
    <section id="cuisines" className="heritage-panel heritage-cuisine scroll-mt-24">
      <div className="heritage-panel__inner">
        <Reveal className="heritage-panel__art-column">
          <div className="heritage-panel__visual heritage-cuisine__visual" aria-hidden="true">
            <HeritageArchitecture />
            <span className="heritage-cuisine__seal">{t.cuisines.eyebrow}</span>
          </div>
        </Reveal>
        <Reveal delay={150} className="heritage-panel__copy heritage-cuisine__copy">
          <p className="heritage-panel__eyebrow"><span aria-hidden="true" />{t.cuisines.eyebrow}<span className="heritage-panel__urdu" aria-hidden="true">ذائقہ</span></p>
          <h2 className="heritage-panel__title">{t.cuisines.title}</h2>
          <p className="heritage-panel__paragraph">{t.cuisines.description}</p>
          <div className="heritage-cuisine__grid">
            {t.cuisines.items.map(([label, text, color]) => (
              <article key={label} className="heritage-cuisine__card">
                <span className="heritage-cuisine__mark" style={{ color }} aria-hidden="true">✦</span>
                <h3>{label}</h3>
                <p>{text}</p>
                <Link href="/products" className="heritage-cuisine__link">
                  {t.cuisines.exploreProducts} <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

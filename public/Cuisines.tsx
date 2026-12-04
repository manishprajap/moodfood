"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useStorefront } from "@/components/storefront/context";
import { HeritageArchitecture, Reveal } from "@/components/storefront/shared";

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
          <p className="heritage-panel__eyebrow"><span aria-hidden="true" />{t.cuisines.eyebrow}</p>
          <h2 className="heritage-panel__title">{t.cuisines.title}</h2>
          <p className="heritage-panel__paragraph">{t.cuisines.description}</p>
          <div className="heritage-cuisine__grid">
              <article key="awadhi" className="heritage-cuisine__card">
                <span className="heritage-cuisine__mark"  aria-hidden="true">✦</span>
                <h3>Awadhi</h3>
                <p>Slow-cooked, aromatic flavours from Lucknow.</p>
                <Link href="/products" className="heritage-cuisine__link">
                  {t.cuisines.exploreProducts} <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </article>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useStorefront } from "../context";
import { localizeProduct } from "../i18n";
import { Reveal } from "../shared";
import "./Cuisines.css";

const MONUMENT_IMAGE = "/images/about/arch-dusk-arches.webp";

type Tile = { key: string; src: string; name?: string; href?: string };

export function Cuisines() {
  const { t, catalog, language } = useStorefront();

  // Fill the empty right side with real dishes from the catalog (3 distinct photos).
  const seen = new Set<string>();
  const tiles: Tile[] = catalog
    .filter((p) => p.image && !seen.has(p.image) && seen.add(p.image))
    .slice(0, 3)
    .map((p) => ({
      key: p.id,
      src: p.image,
      name: localizeProduct(p, language).name,
      href: `/products/${encodeURIComponent(p.id)}`,
    }));
  while (tiles.length < 3) tiles.push({ key: `fallback-${tiles.length}`, src: MONUMENT_IMAGE });

  return (
    <section id="cuisines" className="heritage-panel heritage-cuisine scroll-mt-24">
      <img src={MONUMENT_IMAGE} alt="" aria-hidden="true" className="heritage-cuisine__backdrop" />

      <div className="heritage-panel__inner">
        <Reveal delay={150} className="heritage-panel__copy heritage-cuisine__copy">
          <p className="heritage-panel__eyebrow"><span aria-hidden="true" />{t.cuisines.eyebrow}</p>
          <h2 className="heritage-panel__title">{t.cuisines.title}</h2>
          <p className="heritage-panel__paragraph">{t.cuisines.description}</p>

          {/* Whole card is one link */}
          <Link href="/products" className="heritage-cuisine__grid" aria-label={`Awadhi: ${t.cuisines.exploreProducts}`}>
            <article className="heritage-cuisine__card">
              <h3 className="heritage-cuisine__name serif">Awadhi</h3>
              <p className="heritage-cuisine__text">
                Slow-cooked, aromatic flavours from Lucknow.
              </p>
              <span className="heritage-cuisine__link">
                {t.cuisines.exploreProducts} <ArrowRight size={14} aria-hidden="true" />
              </span>
            </article>
          </Link>
        </Reveal>

        <Reveal delay={300} className="heritage-cuisine__gallery">
          {tiles.map((tile, i) => {
            const body = (
              <>
                <img src={tile.src} alt={tile.name ?? ""} loading="lazy" />
                {tile.name && <span className="heritage-cuisine__tag">{tile.name}</span>}
              </>
            );
            const cls = `heritage-cuisine__tile heritage-cuisine__tile--${"abc"[i]}`;
            return tile.href ? (
              <Link key={tile.key} href={tile.href} className={cls}>{body}</Link>
            ) : (
              <div key={tile.key} className={cls} aria-hidden="true">{body}</div>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}
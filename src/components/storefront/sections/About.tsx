"use client";

import { api, useApi } from "@/lib/storefront-api";
import { useStorefront } from "../context";
import { safeImageUrl } from "../i18n";
import { HeritageArchitecture, Reveal } from "../shared";

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1200&q=85";

function StoryArtwork({ imageUrl, label, stamp }: { imageUrl: string; label: string; stamp?: string }) {
  return (
    <div className="heritage-panel__visual-wrap">
      <div
        className="heritage-panel__visual"
        style={{ backgroundImage: `url('${imageUrl}')` }}
        role="img"
        aria-label={label}
      >
        <HeritageArchitecture />
      </div>
      {stamp && <span className="heritage-panel__stamp">{stamp}</span>}
    </div>
  );
}

export function About() {
  const { t } = useStorefront();
  const { data: content } = useApi("cms-about-us", api.aboutUs);

  if (content?.length) {
    return (
      <>
        {content.map((item, index) => (
          <section
            key={item.id}
            id={index === 0 ? "story" : undefined}
            className="heritage-panel heritage-story scroll-mt-24"
          >
            <div className="heritage-panel__inner">
              <Reveal className="heritage-panel__art-column">
                <StoryArtwork
                  imageUrl={safeImageUrl(item.imageUrl, FALLBACK_IMAGE)}
                  label={item.title}
                />
              </Reveal>
              <Reveal delay={150} className="heritage-panel__copy">
                <p className="heritage-panel__eyebrow"><span aria-hidden="true" />{t.story.eyebrow}<span className="heritage-panel__urdu" aria-hidden="true">اودھ</span></p>
                <h2 className="heritage-panel__title">{item.title}</h2>
                <p className="heritage-panel__paragraph">{item.body}</p>
              </Reveal>
            </div>
          </section>
        ))}
      </>
    );
  }

  return (
    <section id="story" className="heritage-panel heritage-story scroll-mt-24">
      <div className="heritage-panel__inner">
        <Reveal className="heritage-panel__art-column">
          <StoryArtwork imageUrl={safeImageUrl(t.story.image, FALLBACK_IMAGE)} label={t.story.imageAlt} stamp={t.story.stamp} />
        </Reveal>
        <Reveal delay={150} className="heritage-panel__copy">
          <p className="heritage-panel__eyebrow"><span aria-hidden="true" />{t.story.eyebrow}<span className="heritage-panel__urdu" aria-hidden="true">اودھ</span></p>
          <h2 className="heritage-panel__title">{t.story.title} <span className="heritage-panel__script">{t.story.emphasized}</span></h2>
          <p className="heritage-panel__paragraph">{t.story.paragraphOne}</p>
          <p className="heritage-panel__paragraph">{t.story.paragraphTwo}</p>
        </Reveal>
      </div>
    </section>
  );
}

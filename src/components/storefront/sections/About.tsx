"use client";

import { api, useApi } from "@/lib/storefront-api";
import { useStorefront } from "../context";
import { Reveal } from "../shared";

// Artwork lives in /public/images/about/. The first About section uses the
// first image; any further sections cycle through the list.
// Other available images:
//   /images/about/arch-violet.webp
//   /images/about/arch-dusk-arches.webp

function StoryArtwork({ label, stamp }: {  label: string; stamp?: string }) {
  // Rounded rectangular frame: the full picture is shown, with no arch mask or dark overlay
  return (
    <div className="relative mx-auto w-full max-w-[560px]">
      {stamp && <span className="heritage-panel__stamp">{stamp}</span>}
    </div>
  );
}

export function About() {
  const { t, language } = useStorefront();
  const { data: content } = useApi("cms-about-us", api.aboutUs);

  if (content?.length) {
    return (
      <>
        {content.map((item, index) => {
          const title = language === "hi" ? item.translations?.hi?.title?.trim() || item.title : item.title;
          const body = language === "hi" ? item.translations?.hi?.body?.trim() || item.body : item.body;
          return (
            <section
              key={item.id}
              id={index === 0 ? "story" : undefined}
              className="heritage-panel heritage-story scroll-mt-24"
            >
              <div className="heritage-panel__inner">
                <Reveal className="heritage-panel__art-column">
                  {/* item.imageUrl from the CMS is not used here; the local artwork is */}
                  <StoryArtwork label={title} />
                </Reveal>
                <Reveal delay={150} className="heritage-panel__copy">
                  <p className="heritage-panel__eyebrow"><span aria-hidden="true" />{t.story.eyebrow}</p>
                  <h2 className="heritage-panel__title">{title}</h2>
                  <p className="heritage-panel__paragraph">{body}</p>
                </Reveal>
              </div>
            </section>
          );
        })}
      </>
    );
  }

  return (
    <section id="story" className="heritage-panel heritage-story scroll-mt-24">
      <div className="heritage-panel__inner">
        <Reveal className="heritage-panel__art-column">
          <StoryArtwork  label={t.story.imageAlt} stamp={t.story.stamp} />
        </Reveal>
        <Reveal delay={150} className="heritage-panel__copy">
          <p className="heritage-panel__eyebrow"><span aria-hidden="true" />{t.story.eyebrow}</p>
          <h2 className="heritage-panel__title">{t.story.title} <span className="heritage-panel__script">{t.story.emphasized}</span></h2>
          <p className="heritage-panel__paragraph">{t.story.paragraphOne}</p>
          <p className="heritage-panel__paragraph">{t.story.paragraphTwo}</p>
        </Reveal>
      </div>
    </section>
  );
}
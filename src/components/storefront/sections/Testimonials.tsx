"use client";

import { Quote, Star } from "lucide-react";
import { useStorefront } from "../context";
import { SectionHead } from "../shared";

export function Testimonials() {
  const { t, language } = useStorefront();
  return (
    <section id="testimonials" className="awadhi-testimonials scroll-mt-24 mx-auto max-w-[1320px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
      <SectionHead eyebrow={t.testimonials.eyebrow} title={t.testimonials.title} />
      <div className="mb-8 flex justify-center">
        <a
          href="mailto:hello@moodfood.com?subject=Customer%20feedback"
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-gradient-to-r from-[#ffb36b] to-[#ff7c68] px-6 py-3 text-sm font-bold text-[#173b4e] transition hover:brightness-105"
        >
          {language === "hi" ? "अपनी प्रतिक्रिया साझा करें" : "Share feedback"}
        </a>
      </div>
      <div className="grid gap-5 md:grid-cols-3">
        {t.testimonials.items.map((review) => (
          <figure key={review.name} className="awadhi-testimonial-card relative rounded-[24px] border border-[#e9c46a]/40 bg-[#ffffff] p-7">
            <Quote size={34} className="absolute right-6 top-6 text-[#e9c46a]/60" aria-hidden="true" />
            <div className="flex gap-1 text-[#e0a923]" aria-label={t.aria.stars}>
              {Array.from({ length: 5 }, (_, i) => <Star key={i} size={16} fill="currentColor" />)}
            </div>
            <blockquote className="mt-4 text-sm leading-7 text-[#36525b]">“{review.text}”</blockquote>
            <figcaption className="mt-6 flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-[#ff9a4f] to-[#087e8b] text-sm font-bold text-white">{review.name[0]}</span>
              <span>
                <span className="block text-sm font-bold text-[#17364b]">{review.name}</span>
                <span className="block text-[11px] text-[#536873]">{review.area}</span>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

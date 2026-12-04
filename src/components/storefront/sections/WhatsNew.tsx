"use client";

import { api, useApi } from "@/lib/storefront-api";
import { useStorefront } from "../context";
import { SectionHead } from "../shared";

type WhatsNewItem = {
  key: string | number;
  tag: string;
  title: string;
  text: string;
  releasedAt?: string;
};

/** Published updates come from the whats_new table; translations are used as fallback. */
export function WhatsNew() {
  const { t, language } = useStorefront();
  const { data: live } = useApi("whats-new", api.whatsNew);

  const fallbackItems: WhatsNewItem[] = (t.whatsNew?.items ?? []).map(
    (item) => ({
      key: item.title,
      tag: item.tag,
      title: item.title,
      text: item.text,
    })
  );

  const liveItems: WhatsNewItem[] = (live ?? []).map((item) => ({
    key: item.id,
    tag: item.version || (language === "hi" ? "अपडेट" : "Update"),
    title: language === "hi" ? item.translations?.hi?.title?.trim() || item.title : item.title,
    text: language === "hi" ? item.translations?.hi?.description?.trim() || item.description : item.description,
    releasedAt: item.releasedAt,
  }));

  const items = liveItems.length > 0 ? liveItems : fallbackItems;

  return (
    <section
      id="whats-new"
      className="awadhi-whats-new scroll-mt-24 mx-auto max-w-[1320px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12"
    >
      <SectionHead
        eyebrow={t.whatsNew?.eyebrow ?? ""}
        title={t.whatsNew?.title ?? ""}
      />

      <div className="grid gap-5 md:grid-cols-3">
        {items.map((item) => (
          <article
            key={item.key}
            className="group relative overflow-hidden rounded-[24px] border border-[#0e7490]/25 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(23,54,75,0.12)]"
          >
            <span className="inline-flex rounded-full bg-gradient-to-r from-[#ffb36b] to-[#ff7c68] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#173b4e]">
              {item.tag}
            </span>

            <h3 className="serif mt-5 text-2xl leading-tight text-[#17364b]">
              {item.title}
            </h3>

            <p className="mt-3 text-sm leading-6 text-[#536873]">
              {item.text}
            </p>

            {item.releasedAt && (
              <time
                className="mt-6 inline-flex items-center gap-2 text-xs font-bold text-[#a97b1e]"
                dateTime={item.releasedAt}
              >
                {new Intl.DateTimeFormat(language === "hi" ? "hi-IN" : "en-IN", {
                  dateStyle: "medium",
                }).format(new Date(item.releasedAt))}
              </time>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
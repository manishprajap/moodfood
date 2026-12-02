"use client";

import { ChefHat, Clock, Flame, Heart, Leaf, ShieldCheck, Sparkles, Star, Truck, type LucideIcon } from "lucide-react";
import { api, useApi } from "@/lib/storefront-api";
import { useStorefront } from "../context";
import { SectionHead } from "../shared";

const icons: LucideIcon[] = [ChefHat, Leaf, Truck, ShieldCheck];
const iconByName: Record<string, LucideIcon> = {
  chefhat: ChefHat,
  clock: Clock,
  flame: Flame,
  heart: Heart,
  leaf: Leaf,
  shield: ShieldCheck,
  shieldcheck: ShieldCheck,
  sparkles: Sparkles,
  star: Star,
  truck: Truck,
};

export function WhyUs() {
  const { t } = useStorefront();
  const { data: content } = useApi("cms-why-us", api.whyUs);
  const reasons = content?.length
    ? content.map((item) => ({
        title: item.title,
        text: item.description,
        icon: item.icon?.toLowerCase().replace(/[^a-z]/g, "") ?? "",
      }))
    : (t.whyUs?.reasons ?? []).map((reason) => ({ ...reason, icon: "" }));

  return (
    <section
      id="why"
      className="awadhi-why-us scroll-mt-24 bg-gradient-to-b from-[#fffaf0] via-[#fbefcc] to-[#fffaf0]"
    >
      <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
        <SectionHead
          eyebrow={t.whyUs?.eyebrow ?? ""}
          title={t.whyUs?.title ?? ""}
          text={t.whyUs?.description ?? ""}
        />

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {reasons.map((reason, index) => {
            const Icon = iconByName[reason.icon] ?? icons[index % icons.length];

            return (
              <div
                key={`${reason.title}-${index}`}
                className="awadhi-why-card rounded-[24px] border border-[#e9c46a]/40 bg-[#ffffff]/80 p-6 text-center"
              >
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-[#5b2a91] to-[#8a5cc4] text-[#f6dc9a] ring-4 ring-[#e9c46a]/30">
                  <Icon size={22} />
                </span>

                <h3 className="mt-5 text-base font-bold text-[#4a2477]">
                  {reason.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-[#6e5a86]">
                  {reason.text}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
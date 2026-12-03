"use client";

import { advanceOrderHours, minimumOrderGrams } from "@/lib/catalog";
import { useStorefront } from "../context";
import { Reveal } from "../shared";

export function Features() {
  const { t } = useStorefront();

  const facts = [
    {
      value: `${minimumOrderGrams / 1000} ${t.orderFacts.minimumUnit}`,
      label: t.menu.minimum,
    },
    {
      value: `${advanceOrderHours} ${t.orderFacts.hoursUnit}`,
      label: t.menu.orderAhead,
    },
    {
      value: "UPI",
      label: t.orderFacts.paymentAfterConfirm,
    },
  ];

  return (
    <section className="awadhi-feature-strip">
      <div className="awadhi-feature-strip__inner mx-auto grid max-w-[620px] grid-cols-1">
        {facts.map(({ value, label }, index) => (
          <Reveal
            key={label}
            delay={index * 100}
            className="awadhi-order-fact-wrap"
          >
            <div className="awadhi-order-fact">
              <strong>{value}</strong>
              <span>{label}</span>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
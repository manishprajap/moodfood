"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useStorefront } from "../context";
import { ParticleField } from "../shared";
import { whatsAppUrl } from "../utils";

export function HowItWorks() {
  const { t } = useStorefront();
  const ref = useRef<HTMLElement | null>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="how" ref={ref} className={`how-section scroll-mt-24 ${seen ? "is-visible" : ""}`}>
      <ParticleField />
      <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
        <div className="how-heading">
          <div className="mb-4 flex items-center gap-3">
            <span className="how-eyebrow-line" />
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#a97b1e]">{t.how.eyebrow}</p>
          </div>
          <h2 className="serif text-4xl leading-[1.08] text-[#fff] sm:text-5xl lg:text-6xl">{t.how.title}</h2>
        </div>
        <div className="step-track relative mt-12 grid gap-10 md:grid-cols-3 md:gap-6">
          {t.how.steps.map(([step, title, text]) => (
            <article key={step} className="how-step relative z-10 text-center">
              <span className="how-step-number mx-auto grid h-[68px] w-[68px] place-items-center rounded-full text-2xl font-extrabold text-[#fff]">{step}</span>
              <h3 className="mt-5 text-lg font-bold text-[#fff]">{title}</h3>
              <p className="mx-auto mt-2 max-w-[330px] text-sm leading-6 text-[#fff]">{text}</p>
            </article>
          ))}
        </div>
        <div className="how-cta mt-10 text-center">
          <a href={whatsAppUrl(t.whatsapp.planOrder)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#4a2477] px-5 py-3 text-xs font-bold text-[#f6dc9a] transition hover:-translate-y-0.5 hover:bg-[#3a1462]">
            {t.how.cta} <ArrowUpRight size={15} />
          </a>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useState } from "react";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { advanceOrderHours } from "@/lib/catalog";
import { useStorefront } from "../context";
import { Reveal } from "../shared";
import { minimumDeliveryDateTimeLocal, whatsAppUrl } from "../utils";

type BulkForm = { name: string; phone: string; deliveryDate: string; area: string; address: string; note: string };

const field = "w-full rounded-xl border border-[#e9e1ef] px-3.5 py-3 text-sm outline-none transition focus:border-[#712a82]";

export function BulkOrder() {
  const { t, language } = useStorefront();
  const [form, setForm] = useState<BulkForm>({ name: "", phone: "", deliveryDate: "", area: "Gurugram", address: "", note: "" });
  const [error, setError] = useState("");
  const set = <K extends keyof BulkForm>(key: K, value: BulkForm[K]) => setForm((c) => ({ ...c, [key]: value }));

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const requestedAt = new Date(`${form.deliveryDate}T23:59:00`);
    if (Number.isNaN(requestedAt.getTime()) || requestedAt.getTime() < new Date(minimumDeliveryDateTimeLocal()).getTime()) {
      setError(t.bulk.dateError.replace("{hours}", String(advanceOrderHours)));
      return;
    }
    const area = language === "hi" ? (form.area === "Gurugram" ? t.bulk.gurugram : t.bulk.noida) : form.area;
    const w = t.whatsapp;
    const message = `${w.bulkIntro}\n${w.requestedDate}: ${requestedAt.toLocaleDateString(language === "hi" ? "hi-IN" : "en-IN")}\n${w.deliveryTime}: ${w.confirmTime}\n${w.area}: ${area}\n${w.name}: ${form.name}\n${w.phone}: +91 ${form.phone}\n${w.address}: ${form.address}\n${form.note.trim() ? `${w.note}: ${form.note.trim()}\n` : ""}${w.bulkFollowUp}`;
    window.location.assign(whatsAppUrl(message));
  }

  return (
    <section id="order" className="scroll-mt-24 bg-[#fbf8f2] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
      <div className="mx-auto max-w-[1320px]">
        <Reveal className="mb-10 max-w-2xl">
          <p className="eyebrow mb-3 text-[10px] font-bold uppercase tracking-[0.19em] text-[#712a82]">{t.bulk.eyebrow}</p>
          <h2 className="serif text-4xl leading-[1.06] text-[#35153b] sm:text-5xl">{t.bulk.title}</h2>
          <p className="mt-4 text-sm leading-6 text-[#766b7d]">{t.bulk.description}</p>
        </Reveal>

        <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-3xl border border-[#e9e1ef] bg-white p-5 sm:p-7">
            <h3 className="serif mb-6 text-2xl text-[#35153b]">{t.bulk.deliveryDetails}</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="bulk-name" className="mb-1.5 block text-xs font-bold text-[#51465a]">{t.bulk.name}</label>
                <input id="bulk-name" autoComplete="name" required minLength={2} maxLength={120} value={form.name} onChange={(e) => set("name", e.target.value)} className={field} />
              </div>
              <div>
                <label htmlFor="bulk-phone" className="mb-1.5 block text-xs font-bold text-[#51465a]">{t.bulk.mobile}</label>
                <input id="bulk-phone" autoComplete="tel" inputMode="numeric" maxLength={10} minLength={10} pattern="[0-9]{10}" placeholder="98XXXXXXXX" required value={form.phone} onChange={(e) => set("phone", e.target.value.replace(/\D/g, "").slice(0, 10))} className={field} />
              </div>
              <div>
                <label htmlFor="bulk-date" className="mb-1.5 block text-xs font-bold text-[#51465a]">{t.bulk.deliveryDate}</label>
                <input id="bulk-date" type="date" required value={form.deliveryDate} onChange={(e) => set("deliveryDate", e.target.value)} className={field} />
              </div>
              <div>
                <label htmlFor="bulk-area" className="mb-1.5 block text-xs font-bold text-[#51465a]">{t.bulk.area}</label>
                <select id="bulk-area" value={form.area} onChange={(e) => set("area", e.target.value)} className={`${field} bg-white`}>
                  <option value="Gurugram">{t.bulk.gurugram}</option>
                  <option value="Noida">{t.bulk.noida}</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="bulk-address" className="mb-1.5 block text-xs font-bold text-[#51465a]">{t.bulk.address}</label>
                <input id="bulk-address" autoComplete="street-address" required minLength={10} maxLength={2000} value={form.address} onChange={(e) => set("address", e.target.value)} className={field} />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="bulk-note" className="mb-1.5 block text-xs font-bold text-[#51465a]">{t.bulk.note}</label>
                <textarea id="bulk-note" maxLength={500} rows={3} value={form.note} onChange={(e) => set("note", e.target.value)} className={`${field} resize-y`} />
              </div>
            </div>
            <p className="mt-5 text-[11px] leading-5 text-[#766b7d]">{t.bulk.payment}</p>
          </div>

          <div className="group relative min-h-[420px] overflow-hidden rounded-3xl border border-[#e9e1ef] bg-[#35153b] sm:min-h-[520px] lg:min-h-0">
            <div role="img" aria-label={t.bulk.imageAlt} className="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=1400&q=90')" }} />
            <div className="absolute inset-0 bg-gradient-to-t from-[#35153b]/70 via-transparent to-transparent" aria-hidden="true" />
            <span className="absolute bottom-5 left-5 inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#4a2477]">
              <Sparkles size={13} /> {t.bulk.eyebrow}
            </span>
          </div>

          <div className="lg:col-span-2">
            {error && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
            <button type="submit" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#712a82] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#35153b]">
              {t.bulk.sendRequest} <ArrowUpRight size={16} />
            </button>
            <p className="mt-3 text-[11px] leading-5 text-[#766b7d]">{t.bulk.followUp}</p>
          </div>
        </form>
      </div>
    </section>
  );
}

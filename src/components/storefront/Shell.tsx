"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Mail, Menu, Phone, ShoppingBag, Truck, UserRound, X } from "lucide-react";
import { advanceOrderHours, minimumOrderGrams } from "@/lib/catalog";
import { useStorefront } from "./context";
import { localizeProductText } from "./i18n";
import { contact, whatsAppUrl } from "./utils";
import {
  BrandMark,
  FacebookIcon,
  FssaiMark,
  GlobalParticleField,
  InstagramIcon,
  ScrollProgress,
  WhatsAppIcon,
} from "./shared";
import { BagDrawer } from "./BagDrawer";
import { ProductDialog } from "./ProductDialog";
import { AccountDialog } from "./AccountDialog";

export function Shell({ children }: { children: React.ReactNode }) {
  const {
    t, language, setLanguage, promotion, bagCount, bagRing, bagButtonRef,
    setBagOpen, setAccountOpen, signedInPhone,
  } = useStorefront();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { href: "/why-us", label: t.navWhy },
    { href: "/cuisines", label: t.navCuisines },
    { href: "/products", label: t.navProduct },
    { href: "/about-us", label: t.navStory },
    { href: "/whats-new", label: t.navNew },
  ];
  const current = (href: string) => (pathname === href ? "page" : undefined);

  return (
    <main className="overflow-hidden">
      <ScrollProgress />
      <GlobalParticleField />

      {/* Promo bar */}
      <div className="border-y border-[#e9c46a]/50 bg-gradient-to-r from-[#fffaf0] via-[#fbefcc] to-[#fffaf0]">
        <div className="mx-auto flex max-w-[1320px] flex-col items-center justify-between gap-2 px-5 py-2 text-[11px] font-medium tracking-wide sm:px-8 md:flex-row lg:px-12">
          <p className="hidden text-center md:block md:text-left">
            {promotion ? (
              <>
                <span className="font-bold text-[#5b2a91]">{promotion.title}</span>
                <span className="mx-2 text-[#3a1462]/50">·</span>
                {promotion.message}
                {promotion.code && <span className="ml-2 rounded bg-[#ffffff]/60 px-2 py-1 font-bold text-[#3a1462]">{promotion.code}</span>}
              </>
            ) : (
              <>
                {t.promo.defaultLead} <span className="mx-1 text-[#7a4cb0]">✳</span> {t.promo.orderAtLeast}{" "}
                {minimumOrderGrams / 1000} kg, {advanceOrderHours} {t.promo.hoursAhead}
              </>
            )}
          </p>
          <div className="flex items-center gap-4 sm:gap-5">
            <a href={contact.phoneHref} className="inline-flex items-center gap-1.5 font-bold transition hover:text-[#7a4cb0]" aria-label={`${t.aria.call} ${contact.phoneDisplay}`}>
              <Phone size={14} /> {contact.phoneDisplay}
            </a>
            <span className="h-4 w-px bg-[#3a1462]/25" aria-hidden="true" />
            <a href={whatsAppUrl(t.whatsapp.hello)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-bold transition hover:text-[#7a4cb0]" aria-label={t.aria.chatWhatsApp}>
              <WhatsAppIcon /> <span className="hidden sm:inline">WhatsApp</span>
            </a>
            <a href={contact.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-bold transition hover:text-[#7a4cb0]" aria-label={t.aria.instagram}>
              <InstagramIcon /> <span className="hidden sm:inline">Instagram</span>
            </a>
            <a href={contact.facebook} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-bold transition hover:text-[#7a4cb0]" aria-label={t.aria.facebook}>
              <FacebookIcon /> <span className="hidden sm:inline">Facebook</span>
            </a>
          </div>
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[#f6dc9a]/30 bg-[#542670]/95 backdrop-blur-md">
        <div className="mx-auto flex h-[76px] max-w-[1320px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <div className="flex items-center gap-2 sm:gap-3">
            <BrandMark homeLabel={t.aria.home} imageAlt={t.story.logoAlt} />
            <FssaiMark label={t.aria.fssaiLicense} />
          </div>
          <nav className="hidden items-center gap-6 text-[13px] font-semibold text-white xl:flex">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={current(link.href)}
                className={`whitespace-nowrap transition-colors hover:text-[#f6dc9a] ${pathname === link.href ? "text-[#f6dc9a]" : ""}`}
              >
                {link.label}
              </Link>
            ))}
            <Link href="/products" className="whitespace-nowrap rounded-full bg-[#f6dc9a] px-4 py-2 text-[#4a2477] transition hover:bg-white">
              {t.navOrderNow}
            </Link>
          </nav>
          <div className="flex items-center gap-2">
            {signedInPhone ? (
              <Link
                href="/profile"
                aria-label={t.profile.title}
                className="grid h-10 w-10 place-items-center rounded-full border border-[#ffffff]/40 text-xs font-bold text-white transition hover:border-[#f6dc9a] hover:text-[#f6dc9a] sm:flex sm:h-auto sm:w-auto sm:items-center sm:gap-2 sm:px-4 sm:py-2.5"
              >
                <UserRound size={16} />
                <span className="hidden sm:inline">{t.profile.title}</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setAccountOpen(true)}
                aria-label={t.account}
                className="grid h-10 w-10 place-items-center rounded-full border border-[#ffffff]/40 text-xs font-bold text-white transition hover:border-[#f6dc9a] hover:text-[#f6dc9a] sm:flex sm:h-auto sm:w-auto sm:items-center sm:gap-2 sm:px-4 sm:py-2.5"
              >
                <UserRound className="sm:hidden" size={16} />
                <span className="hidden sm:inline">{t.account}</span>
              </button>
            )}
            <button
              ref={bagButtonRef}
              type="button"
              onClick={() => setBagOpen(true)}
              aria-label={`${t.aria.openBag}, ${bagCount} ${t.bag.items}`}
              className="relative grid h-10 w-10 place-items-center rounded-full bg-[#f6dc9a] text-[#4a2477] transition hover:bg-[#ffffff]"
            >
              <span key={bagRing} className={`grid place-items-center ${bagRing ? "anim-bag-ring" : ""}`}>
                <ShoppingBag size={17} strokeWidth={2} />
              </span>
              {bagCount > 0 && (
                <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[#4a2477] px-1 text-[10px] font-bold text-white">
                  {bagCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setLanguage(language === "en" ? "hi" : "en")}
              className="rounded-full border border-[#ffffff]/40 px-3 py-2 text-xs font-bold text-white transition hover:bg-[#ffffff]/15"
              aria-label={t.switchLanguage}
            >
              {language === "en" ? "हिन्दी" : "English"}
            </button>
            <button
              type="button"
              className="grid h-10 w-10 place-items-center rounded-full border border-[#ffffff]/40 text-white xl:hidden"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={menuOpen ? t.aria.closeMenu : t.aria.openMenu}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav className="grid gap-1 border-t border-[#f6dc9a]/30 bg-[#5a1030] px-6 py-3 text-sm font-semibold text-white xl:hidden">
            {navLinks.map((link) => (
              <Link key={link.href} className="rounded-lg px-3 py-2.5" href={link.href} aria-current={current(link.href)} onClick={() => setMenuOpen(false)}>
                {link.label}
              </Link>
            ))}
            <Link className="rounded-lg bg-[#f6dc9a] px-3 py-2.5 font-bold text-[#4a2477]" href="/products" onClick={() => setMenuOpen(false)}>
              {t.navOrderNow}
            </Link>
            <button className="rounded-lg px-3 py-2.5 text-left" onClick={() => { setMenuOpen(false); setAccountOpen(true); }}>
              {t.account}
            </button>
          </nav>
        )}
      </header>

      {children}

      {/* Footer */}
      <footer className="relative overflow-hidden border-t border-[#e9e3d8] bg-[#5c3190]">
        <div className="mx-auto max-w-[1320px] px-5 pt-14 sm:px-8 lg:px-12">
          <div className="grid gap-10 pb-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_2fr_1.3fr]">
            <div>
              <BrandMark large homeLabel={t.aria.home} imageAlt={t.story.logoAlt} />
              <p className="mt-4 max-w-xs text-xs leading-6 text-[#fff]">{t.footer.description}</p>
              <div className="mt-5 flex items-center gap-2">
                {[
                  { href: whatsAppUrl(t.whatsapp.hello), label: "WhatsApp", icon: <WhatsAppIcon size={16} /> },
                  { href: contact.instagram, label: "Instagram", icon: <InstagramIcon size={16} /> },
                  { href: contact.facebook, label: "Facebook", icon: <FacebookIcon size={16} /> },
                ].map((social) => (
                  <a key={social.label} href={social.href} target="_blank" rel="noopener noreferrer" aria-label={social.label} className="grid h-10 w-10 place-items-center rounded-full border border-[#f6dc9a]/40 text-[#f6dc9a] transition hover:-translate-y-0.5 hover:bg-[#f6dc9a] hover:text-[#4a2477]">
                    {social.icon}
                  </a>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                {t.footer.chips.map((chip) => (
                  <span key={chip} className="rounded-full bg-[#ffffff]/12 px-3 py-1.5 text-[10px] font-semibold text-[#f6dc9a]">{chip}</span>
                ))}
              </div>
            </div>

            <div>
              <div className="grid grid-cols-2 gap-10">
                <div>
                  <p className="mb-4 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#f6dc9a]">{t.footer.explore}</p>
                  <div className="grid gap-3 text-xs text-[#fff]">
                    {navLinks.map((link) => (
                      <Link key={link.href} href={link.href} className="transition hover:text-[#f6dc9a]">{link.label}</Link>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="mb-4 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#f6dc9a]">{t.footer.menu}</p>
                  <div className="grid gap-3 text-xs text-[#fff]">
                    {["Kebabs", "Marinades", "Curries", "Snacks"].map((item) => (
                      <Link key={item} href="/products" className="transition hover:text-[#f6dc9a]">{localizeProductText(item, language)}</Link>
                    ))}
                    <Link href="/#frozen-menu" className="transition hover:text-[#f6dc9a]">{t.footer.frozenMenu}</Link>
                  </div>
                </div>
              </div>
              <div className="mt-8 flex justify-center">
                <FssaiMark label={t.aria.fssaiLicense} size={150} />
              </div>
            </div>

            <div>
              <p className="mb-4 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#f6dc9a]">{t.footer.sayHello}</p>
              <div className="grid gap-3 text-xs text-[#fff]">
                {[
                  { href: whatsAppUrl(t.whatsapp.hello), label: t.footer.whatsappUs, icon: <WhatsAppIcon size={15} />, external: true },
                  { href: contact.phoneHref, label: contact.phoneDisplay, icon: <Phone size={15} /> },
                  { href: "mailto:hello@moodfood.com", label: "hello@moodfood.com", icon: <Mail size={15} /> },
                  { href: contact.instagram, label: "@mood.foodworld", icon: <InstagramIcon size={15} />, external: true },
                  { href: contact.facebook, label: "Facebook", icon: <FacebookIcon size={15} />, external: true },
                ].map((item) => (
                  <a key={item.label} href={item.href} {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="group flex items-center gap-3 transition hover:text-[#f6dc9a]">
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-[#ffffff]/15 text-[#f6dc9a] transition group-hover:bg-[#f6dc9a] group-hover:text-[#4a2477]">{item.icon}</span>
                    {item.label}
                  </a>
                ))}
              </div>
              <p className="mt-5 flex items-start gap-2 text-[11px] leading-5 text-[#fff]/80">
                <Truck size={14} className="mt-0.5 shrink-0 text-[#f6dc9a]" /> {t.footer.deliveryArea}
              </p>
            </div>
          </div>
        </div>

        <p aria-hidden="true" className="serif pointer-events-none select-none whitespace-nowrap text-center text-[clamp(4rem,15vw,13rem)] leading-[0.8] text-[#ffffff]/[0.07]">Mood Food</p>
        <div className="relative border-t border-[#f6dc9a]/25 px-5 py-4 text-center text-[13px] text-[#fff]">{t.footer.copyright}</div>
      </footer>

      <a href={whatsAppUrl(t.whatsapp.placeOrder)} target="_blank" rel="noopener noreferrer" aria-label={t.aria.whatsapp} className="floating-whatsapp">
        <WhatsAppIcon size={28} />
      </a>

      <BagDrawer />
      <ProductDialog />
      <AccountDialog />
    </main>
  );
}

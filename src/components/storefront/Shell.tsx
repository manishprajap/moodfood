"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Mail, Menu, Phone, Search, ShoppingBag, Truck, UserRound, X } from "lucide-react";
import { advanceOrderHours, formatPrice, minimumOrderGrams, type Product } from "@/lib/catalog";
import { api } from "@/lib/storefront-api";
import { useStorefront } from "./context";
import { localizeProduct, localizeProductText } from "./i18n";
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
    t, language, setLanguage, promotion, bagCount, bagGrams, bagRing, bagButtonRef,
    setBagOpen, setAccountOpen, signedInPhone, setProductSearchResults,
  } = useStorefront();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchState, setSearchState] = useState<{
    query: string;
    status: "idle" | "loading" | "loaded" | "error";
    results: Product[];
  }>({ query: "", status: "idle", results: [] });
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const scrollToMenuAfterNavigation = useRef(false);

  const navLinks = [
    { href: "/why-us", label: t.navWhy },
    { href: "/cuisines", label: t.navCuisines },
    { href: "/products", label: t.navProduct },
    { href: "/about-us", label: t.navStory },
    { href: "/whats-new", label: t.navNew },
  ];
  const sectionHref = (id: string) => pathname === "/" ? `#${id}` : `/#${id}`;
  const headerLinks = [
    { href: "/products", label: t.headerNav.menu },
    { href: "/about-us", label: t.headerNav.story },
    { href: sectionHref("how"), label: t.headerNav.how },
    { href: sectionHref("order"), label: t.headerNav.order },
    { href: sectionHref("faq"), label: t.headerNav.faq },
  ];
  const current = (href: string) => (pathname === href ? "page" : undefined);
  const bagWeightKg = new Intl.NumberFormat(language === "hi" ? "hi-IN" : "en-IN", {
    maximumFractionDigits: 1,
  }).format(bagGrams / 1000);
  const normalizedSearchQuery = searchQuery.trim();
  const showSearchResults = searchOpen && normalizedSearchQuery.length >= 2;
  const currentSearch = searchState.query === normalizedSearchQuery
    ? searchState
    : { status: "loading" as const, results: [] as Product[] };

  useEffect(() => {
    if (!searchOpen || normalizedSearchQuery.length < 2) return;

    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      setSearchState({ query: normalizedSearchQuery, status: "loading", results: [] });
      void api.searchProducts(normalizedSearchQuery, controller.signal).then((results) => {
        if (!controller.signal.aborted) {
          setSearchState({ query: normalizedSearchQuery, status: "loaded", results });
        }
      }).catch((error: unknown) => {
        if (!controller.signal.aborted) {
          console.error("Could not search storefront products:", error);
          setSearchState({ query: normalizedSearchQuery, status: "error", results: [] });
        }
      });
    }, 250);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [normalizedSearchQuery, searchOpen]);

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    if (!scrollToMenuAfterNavigation.current || pathname !== "/products") return;

    const frame = window.requestAnimationFrame(() => {
      const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
      document.getElementById("menu")?.scrollIntoView({ behavior, block: "start" });
      scrollToMenuAfterNavigation.current = false;
    });

    return () => window.cancelAnimationFrame(frame);
  }, [pathname]);

  function closeSearch() {
    setSearchOpen(false);
    setSearchQuery("");
  }

  function openSearchResult(product: Product) {
    setProductSearchResults([product]);
    closeSearch();
    setMenuOpen(false);

    if (pathname === "/" || pathname === "/products") {
      router.push(pathname === "/" ? "/#menu" : "/products#menu", { scroll: false });
      window.requestAnimationFrame(() => {
        const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
        document.getElementById("menu")?.scrollIntoView({ behavior, block: "start" });
      });
      return;
    }

    scrollToMenuAfterNavigation.current = true;
    router.push("/products#menu", { scroll: false });
  }

  return (
    <main className="awadhi-shell overflow-hidden">
      <ScrollProgress />
      <GlobalParticleField />

      {/* Promo bar */}
      <div className="awadhi-topbar border-y border-[#c6a15b]/35 bg-[#2d1119] text-[#f7edcf]">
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
            <div className="awadhi-topbar-tools hidden items-center gap-2 xl:flex">
              {signedInPhone ? (
                <Link href="/profile" aria-label={t.profile.title} className="awadhi-topbar-control">
                  <UserRound size={13} />
                </Link>
              ) : (
                <button type="button" onClick={() => setAccountOpen(true)} aria-label={t.account} className="awadhi-topbar-control">
                  <UserRound size={13} />
                </button>
              )}
              <button type="button" onClick={() => setLanguage(language === "en" ? "hi" : "en")} aria-label={t.switchLanguage} className="awadhi-topbar-control">
                {language === "en" ? "हिन्दी" : "English"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Header */}
      <header className="awadhi-header sticky top-0 z-30 border-b border-[#c6a15b]/45 bg-[#2d1119]/98 shadow-[0_8px_24px_rgba(45,17,25,0.16)] backdrop-blur-md">
        <div className="awadhi-header-inner mx-auto flex h-[82px] max-w-[1320px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <div className="awadhi-brand-lockup">
            <BrandMark homeLabel={t.aria.home} imageAlt={t.story.logoAlt} />
            <span className="awadhi-brand-copy" aria-hidden="true">
              <span className="awadhi-brand-title">Mood Food</span>
              <span className="awadhi-brand-subtitle">The Awadhi Kitchen</span>
            </span>
          </div>
          <nav className="awadhi-primary-nav hidden items-center gap-6 text-[13px] font-semibold text-white xl:flex" aria-label="Main navigation">
            {headerLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={current(link.href)}
                className={`whitespace-nowrap transition-colors hover:text-[#f6dc9a] ${pathname === link.href ? "text-[#f6dc9a]" : ""}`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className={`awadhi-header-search${searchOpen ? " is-open" : ""}`}>
            <button
              type="button"
              className="awadhi-search-toggle"
              onClick={() => {
                setMenuOpen(false);
                setSearchOpen(true);
              }}
              aria-label={t.headerNav.search.label}
              aria-expanded={searchOpen}
            >
              <Search size={18} />
            </button>
            <form
              className="awadhi-search-form"
              role="search"
              onSubmit={(event) => {
                event.preventDefault();
                if (currentSearch.results[0]) openSearchResult(currentSearch.results[0]);
              }}
            >
              <Search className="awadhi-search-icon" size={16} aria-hidden="true" />
              <input
                ref={searchInputRef}
                type="search"
                role="combobox"
                aria-label={t.headerNav.search.label}
                aria-autocomplete="list"
                aria-expanded={showSearchResults}
                aria-controls={showSearchResults ? "awadhi-search-listbox" : undefined}
                autoComplete="off"
                placeholder={t.headerNav.search.placeholder}
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={(event) => setSearchQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") closeSearch();
                }}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="awadhi-search-clear"
                  onClick={() => setSearchQuery("")}
                  aria-label={t.headerNav.search.clear}
                >
                  <X size={14} />
                </button>
              )}
              <button
                type="button"
                className="awadhi-search-close"
                onClick={closeSearch}
                aria-label={t.headerNav.search.close}
              >
                <X size={17} />
              </button>
            </form>
            {showSearchResults && (
              <div className="awadhi-search-results" aria-live="polite">
                {currentSearch.status === "loading" && <p className="awadhi-search-message" role="status">{t.headerNav.search.loading}</p>}
                {currentSearch.status === "error" && <p className="awadhi-search-message is-error" role="alert">{t.headerNav.search.error}</p>}
                {currentSearch.status === "loaded" && currentSearch.results.length === 0 && (
                  <p className="awadhi-search-message" role="status">{t.headerNav.search.noResults}</p>
                )}
                <ul id="awadhi-search-listbox" role="listbox">
                  {currentSearch.results.map((product) => {
                    const display = localizeProduct(product, language);
                    return (
                      <li key={product.id} role="none">
                        <button
                          type="button"
                          role="option"
                          aria-selected="false"
                          className="awadhi-search-result"
                          onClick={() => openSearchResult(product)}
                        >
                          <span className="awadhi-search-result__details">
                            <span className="awadhi-search-result__name">{display.name}</span>
                            <span className="awadhi-search-result__meta">{display.category} · {product.pack}</span>
                          </span>
                          <span className="awadhi-search-result__price">{formatPrice(product.price)}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
          <div className="awadhi-header-actions flex items-center gap-2">
            <a
              href={whatsAppUrl(t.whatsapp.hello)}
              target="_blank"
              rel="noopener noreferrer"
              className="awadhi-header-whatsapp hidden items-center gap-2 border border-[#c6a15b]/60 px-4 py-2.5 text-sm font-semibold text-[#f0d8a1] transition hover:bg-[#f0d8a1] hover:text-[#2d1039] xl:inline-flex"
              aria-label={t.aria.chatWhatsApp}
            >
              <WhatsAppIcon size={15} />
              <span>WhatsApp</span>
            </a>
            <button
              ref={bagButtonRef}
              type="button"
              onClick={() => setBagOpen(true)}
              aria-label={`${t.aria.openBag}, ${bagCount} ${t.bag.items}`}
              className="awadhi-header-bag relative inline-flex h-11 items-center justify-center gap-2 bg-[#d7b96f] px-4 text-sm text-[#28152d] transition hover:bg-[#edd38d]"
            >
              <span key={bagRing} className={`grid place-items-center ${bagRing ? "anim-bag-ring" : ""}`}>
                <ShoppingBag size={15} strokeWidth={2} />
              </span>
              <span className="awadhi-header-bag__label">{t.headerNav.bag} · {bagWeightKg} {t.headerNav.kg}</span>
              {bagCount > 0 && (
                <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[#4a2477] px-1 text-[10px] font-bold text-white">
                  {bagCount}
                </span>
              )}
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
          <nav className="awadhi-mobile-nav grid gap-1 border-t border-[#dfc98f]/30 bg-[#35151d] px-6 py-3 text-sm font-semibold text-[#fbf7ed] 2xl:hidden" aria-label="Mobile navigation">
            {headerLinks.map((link) => (
              <Link key={link.href} className="rounded-lg px-3 py-2.5" href={link.href} aria-current={current(link.href)} onClick={() => setMenuOpen(false)}>
                {link.label}
              </Link>
            ))}
            <div className="awadhi-mobile-nav__more grid gap-1 border-t border-[#dfc98f]/30 pt-2">
              {navLinks.filter((link) => link.href !== "/products" && link.href !== "/about-us").map((link) => (
                <Link key={link.href} className="rounded-lg px-3 py-2.5" href={link.href} aria-current={current(link.href)} onClick={() => setMenuOpen(false)}>
                  {link.label}
                </Link>
              ))}
            </div>
            <a href={whatsAppUrl(t.whatsapp.hello)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg px-3 py-2.5" onClick={() => setMenuOpen(false)}>
              <WhatsAppIcon size={15} /> WhatsApp
            </a>
            <button className="rounded-lg px-3 py-2.5 text-left" onClick={() => { setMenuOpen(false); setAccountOpen(true); }}>
              {signedInPhone ? t.profile.title : t.account}
            </button>
            <button className="rounded-lg px-3 py-2.5 text-left" onClick={() => setLanguage(language === "en" ? "hi" : "en")} aria-label={t.switchLanguage}>
              {language === "en" ? "हिन्दी" : "English"}
            </button>
          </nav>
        )}
      </header>

      {children}

      {/* Footer */}
      <footer className="awadhi-footer relative overflow-hidden border-t-4 border-[#c6a15b] bg-[#2d1119]">
        <div className="mx-auto max-w-[1320px] px-5 pt-14 sm:px-8 lg:px-12">
          <div className="awadhi-footer-grid grid gap-10 pb-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_2fr_1.3fr]">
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
              <div className="mt-6 flex justify-start">
                <FssaiMark label={t.aria.fssaiLicense} size={150} />
              </div>
            </div>

            <div className="awadhi-footer-links">
              <div className="awadhi-footer-link-grid grid grid-cols-2 gap-10">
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

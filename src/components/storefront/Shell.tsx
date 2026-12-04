"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Mail,
  MessageCircle,
  Menu,
  Package,
  Phone,
  Search,
  ShoppingBag,
  Truck,
  User,
  X,
} from "lucide-react";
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
import { AccountDialog } from "./AccountDialog";
import "./shell-banner.css";

const BANNER_IMAGE = "/images/about/arch-dusk-arches.webp";

export function Shell({ children }: { children: React.ReactNode }) {
  const {
    t, language, setLanguage, promotion, bagCount, bagRing, bagButtonRef, catalog, categories, categoryLabels,
    setAccountOpen, signedInPhone, setProductSearchResults, signOut,
  } = useStorefront();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchCategory, setSearchCategory] = useState<string | null>(null);
  const scrollToMenuAfterNavigation = useRef(false);

  const navLinks = [
    { href: "/why-us", label: t.navWhy },
    { href: "/cuisines", label: t.navCuisines },
    { href: "/products", label: t.navProduct },
    { href: "/about-us", label: t.navStory },
    { href: "/whats-new", label: t.navNew },
    { href: "/#testimonials", label: t.navFeedback },
  ];
  const headerLinks = [
    { href: "/why-us", label: t.navWhy },
    { href: "/products", label: t.navProduct },
    { href: "/cuisines", label: t.navCuisines },
    { href: "/orders", label: t.headerNav.order },
    { href: "/about-us", label: t.navStory },
    { href: "/#testimonials", label: t.navFeedback },
  ];
  // Account dropdown items (swap labels for t.headerNav.* keys once added to i18n)
  const accountLinks = [
    { href: "/profile", label: "My Profile", icon: <User size={15} /> },
    // { href: "/dashboard", label: "Dashboard", icon: <LayoutDashboard size={15} /> },
    { href: "/orders", label: "Orders", icon: <Package size={15} /> },
  ];
  const current = (href: string) => (pathname === href ? "page" : undefined);
  const searchCategories = useMemo(
    () => categories.filter((category) =>
      catalog.some((product) => product.category.trim().toLocaleLowerCase() === category.trim().toLocaleLowerCase()),
    ),
    [catalog, categories],
  );
  const footerMenuCategories = searchCategories.length > 0
    ? searchCategories
    : categories.length > 0
      ? categories
      : ["Kebabs", "Marinades", "Curries"];

  useEffect(() => {
    if (!scrollToMenuAfterNavigation.current || pathname !== "/products") return;

    const frame = window.requestAnimationFrame(() => {
      const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
      document.getElementById("menu")?.scrollIntoView({ behavior, block: "start" });
      scrollToMenuAfterNavigation.current = false;
    });

    return () => window.cancelAnimationFrame(frame);
  }, [pathname]);

  // Account dropdown: close on outside click or Escape
  useEffect(() => {
    if (!accountMenuOpen) return;
    const onMouseDown = (e: MouseEvent) => {
      if (!accountMenuRef.current?.contains(e.target as Node)) setAccountMenuOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAccountMenuOpen(false);
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [accountMenuOpen]);

  function navigateToMenu() {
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

  function searchMenu(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = searchQuery.trim().toLocaleLowerCase();
    const normalizedCategory = searchCategory?.trim().toLocaleLowerCase() ?? null;
    const filteredResults = catalog.filter((product) => {
      const matchesCategory =
        normalizedCategory === null || product.category.trim().toLocaleLowerCase() === normalizedCategory;
      const searchableText = [
        product.name,
        product.category,
        product.cuisine,
        product.description,
        product.pack,
        product.badge ?? "",
        product.ingredients ?? "",
        product.storageInstructions ?? "",
        product.allergenAdvice ?? "",
        ...Object.values(product.translations?.hi ?? {}),
        categoryLabels[product.category] ?? "",
      ].join(" ").toLocaleLowerCase();

      return matchesCategory && (!query || searchableText.includes(query));
    });

    setProductSearchResults(query || normalizedCategory ? filteredResults : null);
    navigateToMenu();
  }

  function filterFooterMenu(category: string) {
    const normalizedCategory = category.trim().toLocaleLowerCase();
    setSearchQuery("");
    setSearchCategory(null);
    setProductSearchResults(
      catalog.filter((product) => product.category.trim().toLocaleLowerCase() === normalizedCategory),
    );
    navigateToMenu();
  }

  async function handleSignOut() {
    setAccountMenuOpen(false);
    setMenuOpen(false);
    const ok = await signOut();
    if (ok) router.replace("/");
  }

  return (
    <main className="awadhi-shell overflow-hidden">
      <ScrollProgress />
      <GlobalParticleField />

      {/* Promo bar */}
      <div className="awadhi-topbar border-y border-white/15 text-[#f7edcf]">
        <div className="mx-auto flex max-w-[1320px] flex-col items-center justify-between gap-2 px-5 py-2 text-[11px] font-medium tracking-wide sm:px-8 md:flex-row lg:px-12">
          <p className="hidden text-center md:block md:text-left">
            {promotion ? (
              <>
                <span className="font-bold text-[#ffe08a]">{promotion.title}</span>
                <span className="mx-2 text-[#ffe08a]/50">·</span>
                {promotion.message}
                {promotion.code && <span className="ml-2 rounded bg-[#ffffff]/90 px-2 py-1 font-bold text-[#17364b]">{promotion.code}</span>}
              </>
            ) : (
              <>
                {t.promo.defaultLead} <span className="mx-1 text-[#ffe08a]">✳</span> {t.promo.orderAtLeast}{" "}
                {minimumOrderGrams / 1000} kg, {advanceOrderHours} {t.promo.hoursAhead}
              </>
            )}
          </p>
          <div className="flex items-center gap-4 sm:gap-5">
            <a href={contact.phoneHref} className="inline-flex items-center gap-1.5 font-bold transition hover:text-[#ffe08a]" aria-label={`${t.aria.call} ${contact.phoneDisplay}`}>
              <Phone size={14} /> {contact.phoneDisplay}
            </a>
            <span className="h-4 w-px bg-[#ffe08a]/25" aria-hidden="true" />
            <a href={whatsAppUrl(t.whatsapp.hello)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-bold transition hover:text-[#ffe08a]" aria-label={t.aria.chatWhatsApp}>
              <WhatsAppIcon /> <span className="hidden sm:inline">WhatsApp</span>
            </a>
            <a href={contact.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-bold transition hover:text-[#ffe08a]" aria-label={t.aria.instagram}>
              <InstagramIcon /> <span className="hidden sm:inline">Instagram</span>
            </a>
            <a href={contact.facebook} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-bold transition hover:text-[#ffe08a]" aria-label={t.aria.facebook}>
              <FacebookIcon /> <span className="hidden sm:inline">Facebook</span>
            </a>
            <Link href="/#testimonials" className="awadhi-topbar-feedback inline-flex items-center gap-1.5 font-bold transition" aria-label={t.navFeedback}>
              <MessageCircle size={14} aria-hidden="true" /> <span className="hidden sm:inline">{t.navFeedback}</span>
            </Link>
          </div>
          <span className="awadhi-header-fssai">
            <FssaiMark label={t.aria.fssaiLicense} size={84} />
          </span>
        </div>
      </div>

      {/* Header */}
      <header className="awadhi-header sticky top-0 z-30 border-b border-white/20 shadow-[0_8px_24px_rgba(7,51,79,0.16)] backdrop-blur-md">
        <div className="awadhi-header-inner mx-auto flex h-[138px] max-w-[1320px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <div className="awadhi-brand-lockup">
            <BrandMark homeLabel={t.aria.home} imageAlt={t.story.logoAlt} />

            <div className="awadhi-brand-text">
              <Link href="/" aria-label={t.aria.home}>
                <span className="awadhi-brand-name">
                  Mood Food
                </span>
                <span className="awadhi-brand-tagline">Quick food for easy life</span>
              </Link>
            </div>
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

          <div className="awadhi-header-actions flex items-center gap-2">
            {/* Account: dropdown when signed in, login dialog otherwise */}
            {signedInPhone ? (
              <div
                ref={accountMenuRef}
                className="relative hidden xl:block"
                onMouseEnter={() => setAccountMenuOpen(true)}
                onMouseLeave={() => setAccountMenuOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((open) => !open)}
                  aria-haspopup="menu"
                  aria-expanded={accountMenuOpen}
                  className="awadhi-header-control awadhi-header-profile inline-flex items-center gap-1.5"
                >
                  {t.headerNav.profile}
                  <ChevronDown
                    size={14}
                    className={`transition-transform ${accountMenuOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {accountMenuOpen && (
                  // pt-2 keeps the hover area continuous between button and menu
                  <div className="absolute right-0 top-full z-50 pt-2">
                    <div
                      role="menu"
                      className="w-56 overflow-hidden rounded-lg border border-[#ffd166]/45 bg-[#07334f] py-1 shadow-[0_12px_32px_rgba(0,0,0,0.35)]"
                    >
                      <div className="border-b border-[#f6dc9a]/20 px-4 py-2.5 text-xs text-[#f6dc9a]/80">
                        +91 {signedInPhone}
                      </div>

                      {accountLinks.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          role="menuitem"
                          onClick={() => setAccountMenuOpen(false)}
                          className={`flex items-center gap-3 px-4 py-2.5 text-[13px] font-semibold transition hover:bg-[#f6dc9a]/10 hover:text-[#f6dc9a] ${pathname === item.href ? "text-[#f6dc9a]" : "text-white"
                            }`}
                        >
                          <span className="text-[#f6dc9a]">{item.icon}</span>
                          {item.label}
                        </Link>
                      ))}

                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleSignOut}
                        className="flex w-full items-center gap-3 border-t border-[#f6dc9a]/20 px-4 py-2.5 text-left text-[13px] font-semibold text-white transition hover:bg-[#f6dc9a]/10 hover:text-[#f6dc9a]"
                      >
                        <span className="text-[#f6dc9a]"><LogOut size={15} /></span>
                        Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAccountOpen(true)}
                className="awadhi-header-control hidden xl:inline-flex"
              >
                {t.headerNav.login}
              </button>
            )}

            <button
              ref={bagButtonRef}
              type="button"
              onClick={() => router.push("/bag")}
              aria-label={`${t.aria.openBag}, ${bagCount} ${t.bag.items}`}
              className="awadhi-header-bag relative inline-flex h-11 items-center justify-center gap-2 bg-[#d7b96f] px-2 text-sm text-[#17364b] transition hover:bg-[#edd38d]"
            >
              <span key={bagRing} className={`grid place-items-center ${bagRing ? "anim-bag-ring" : ""}`}>
                <ShoppingBag size={15} strokeWidth={2} />
              </span>
              <span className="awadhi-header-bag__label">{t.headerNav.bag}</span>
              {bagCount > 0 && (
                <span className="awadhi-header-bag__count">{bagCount}</span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setLanguage(language === "en" ? "hi" : "en")}
              aria-label={t.switchLanguage}
              className="awadhi-header-control hidden xl:inline-flex"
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
          <nav className="awadhi-mobile-nav grid gap-1 border-t border-[#dfc98f]/30 bg-[#07334f] px-6 py-3 text-sm font-semibold text-[#fbf7ed] 2xl:hidden" aria-label="Mobile navigation">
            {headerLinks.map((link) => (
              <Link key={link.href} className="rounded-lg px-3 py-2.5" href={link.href} aria-current={current(link.href)} onClick={() => setMenuOpen(false)}>
                {link.label}
              </Link>
            ))}
            <div className="awadhi-mobile-nav__more grid gap-1 border-t border-[#dfc98f]/30 pt-2">
              {navLinks.filter((link) => !headerLinks.some((headerLink) => headerLink.href === link.href)).map((link) => (
                <Link key={link.href} className="rounded-lg px-3 py-2.5" href={link.href} aria-current={current(link.href)} onClick={() => setMenuOpen(false)}>
                  {link.label}
                </Link>
              ))}
            </div>
            <a href={whatsAppUrl(t.whatsapp.hello)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg px-3 py-2.5" onClick={() => setMenuOpen(false)}>
              <WhatsAppIcon size={15} /> WhatsApp
            </a>

            {/* Mobile account section */}
            {signedInPhone ? (
              <div className="grid gap-1 border-t border-[#dfc98f]/30 pt-2">
                {accountLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={current(item.href)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2.5"
                    onClick={() => setMenuOpen(false)}
                  >
                    <span className="text-[#f6dc9a]">{item.icon}</span> {item.label}
                  </Link>
                ))}
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-left"
                  onClick={handleSignOut}
                >
                  <span className="text-[#f6dc9a]"><LogOut size={15} /></span> Sign out
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="rounded-lg px-3 py-2.5 text-left"
                onClick={() => { setMenuOpen(false); setAccountOpen(true); }}
              >
                {t.headerNav.login}
              </button>
            )}

            <button className="rounded-lg px-3 py-2.5 text-left" onClick={() => setLanguage(language === "en" ? "hi" : "en")} aria-label={t.switchLanguage}>
              {language === "en" ? "हिन्दी" : "English"}
            </button>
          </nav>
        )}
      </header>

      {/* Search banner: heritage image background (see shell-banner.css) */}
      <form
        className="hero-banner-search awadhi-search-band"
        style={{ "--banner-image": `url('${BANNER_IMAGE}')` } as React.CSSProperties}
        onSubmit={searchMenu}
      >
        <div className="awadhi-search-band__inner">
          <div className="hero-banner-search__categories" role="group" aria-label={t.headerNav.search.filterLabel}>
            {[null, ...searchCategories].map((category) => (
              <button
                key={category ?? "all"}
                type="button"
                aria-pressed={searchCategory === category}
                className={`hero-banner-search__category${searchCategory === category ? " is-active" : ""}`}
                onClick={() => setSearchCategory(category)}
              >
                {category === null ? t.menu.allCategories : categoryLabels[category] ?? localizeProductText(category, language)}
              </button>
            ))}
          </div>
          <div className="hero-banner-search__row">
            <label className="hero-banner-search__input">
              <Search size={18} aria-hidden="true" />
              <span className="sr-only">{t.headerNav.search.label}</span>
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder={t.headerNav.search.placeholder}
              />
            </label>
            <button type="submit" className="hero-banner-search__submit">
              <Search size={16} aria-hidden="true" />
              {t.headerNav.search.submit}
            </button>
          </div>
        </div>
      </form>

      {children}

      {/* Footer */}
      <footer className="awadhi-footer relative overflow-hidden border-t-4 border-[#c6a15b]">
        <div className="mx-auto max-w-[1320px] px-5 pt-14 sm:px-8 lg:px-12">
          <div className="awadhi-footer-grid grid gap-10 pb-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_2fr_1.3fr]">
            <div>
              <BrandMark large homeLabel={t.aria.home} imageAlt={t.story.logoAlt} />
              <p className="mt-4 max-w-xs text-xs leading-6 text-[#fff]">{t.footer.description}</p>
              <div className="mt-5 flex flex-wrap items-center gap-2">
                {[
                  { href: whatsAppUrl(t.whatsapp.hello), label: "WhatsApp", icon: <WhatsAppIcon size={16} /> },
                  { href: contact.instagram, label: "Instagram", icon: <InstagramIcon size={16} /> },
                  { href: contact.facebook, label: "Facebook", icon: <FacebookIcon size={16} /> },
                ].map((social) => (
                  <a key={social.label} href={social.href} target="_blank" rel="noopener noreferrer" aria-label={social.label} className="grid h-10 w-10 place-items-center rounded-full border border-[#f6dc9a]/40 text-[#f6dc9a] transition hover:-translate-y-0.5 hover:bg-[#f6dc9a] hover:text-[#17364b]">
                    {social.icon}
                  </a>
                ))}
                <span className="ml-auto">
                  <FssaiMark label={t.aria.fssaiLicense} size={150} />
                </span>
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                {t.footer.chips.map((chip) => (
                  <span key={chip} className="rounded-full bg-[#ffffff]/12 px-3 py-1.5 text-[10px] font-semibold text-[#f6dc9a]">{chip}</span>
                ))}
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
                    {footerMenuCategories.map((item) => (
                      <Link
                        key={item}
                        href="/products#menu"
                        onClick={(event) => {
                          event.preventDefault();
                          filterFooterMenu(item);
                        }}
                        aria-label={`${categoryLabels[item] ?? localizeProductText(item, language)} - filter products by category`}
                        className="transition hover:text-[#f6dc9a]"
                      >
                        {categoryLabels[item] ?? localizeProductText(item, language)}
                      </Link>
                    ))}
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
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-[#ffffff]/15 text-[#f6dc9a] transition group-hover:bg-[#f6dc9a] group-hover:text-[#17364b]">{item.icon}</span>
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

      <AccountDialog />
    </main>
  );
}
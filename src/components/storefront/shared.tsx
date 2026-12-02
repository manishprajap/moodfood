"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/* ---------- Icons ---------- */
export function WhatsAppIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.95L2 22l5.2-1.5A9.94 9.94 0 1 0 12.04 2Zm0 18.1a8.1 8.1 0 0 1-4.13-1.13l-.3-.18-3.08.89.9-3-.2-.31a8.12 8.12 0 1 1 6.81 3.73Zm4.45-6.07c-.24-.12-1.44-.71-1.66-.79-.22-.08-.39-.12-.55.12-.16.24-.63.79-.77.95-.14.16-.28.18-.52.06a6.6 6.6 0 0 1-1.95-1.2 7.3 7.3 0 0 1-1.35-1.69c-.14-.24-.02-.37.1-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.55-1.32-.75-1.8-.2-.47-.4-.41-.55-.42h-.47c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.69 2.58 4.1 3.62.57.25 1.02.4 1.37.51.58.18 1.1.16 1.51.1.46-.07 1.44-.59 1.64-1.16.2-.57.2-1.06.14-1.16-.06-.1-.22-.16-.46-.28Z" />
    </svg>
  );
}

export function InstagramIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function FacebookIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M13.5 22v-8.2h2.8l.5-3.3h-3.3V8.4c0-.95.4-1.7 1.8-1.7h1.6V3.8c-.3 0-1.3-.1-2.4-.1-2.5 0-4.1 1.5-4.1 4.2v2.6H7.6v3.3h2.8V22h3.1Z" />
    </svg>
  );
}

/* ---------- Motion helpers ---------- */
export function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.classList.add("is-visible");
      return () => el.classList.remove("is-visible");
    }
    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.context(() => {
      gsap.fromTo(
        el,
        { autoAlpha: 0, y: 32 },
        {
          autoAlpha: 1,
          y: 0,
          delay: delay / 1000,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true, onEnter: () => el.classList.add("is-visible") },
        },
      );
    }, el);
    return () => {
      context.revert();
      el.classList.remove("is-visible");
    };
  }, [delay]);

  return (
    <div ref={ref} className={`reveal ${className}`}>
      {children}
    </div>
  );
}

export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.context(() => {
      gsap.fromTo(
        el,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: document.documentElement,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.25,
            invalidateOnRefresh: true,
          },
        },
      );
    }, el);
    return () => context.revert();
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[45] h-[3px]" aria-hidden="true">
      <div ref={ref} className="scroll-progress h-full origin-left" style={{ transform: "scaleX(0)" }} />
    </div>
  );
}

export function GlobalParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const colors = ["241,210,106", "167,78,184", "113,42,130", "255,255,255"];
    type Particle = { x: number; y: number; r: number; vx: number; vy: number; phase: number; speed: number; c: string };
    let width = 0;
    let height = 0;
    let raf = 0;
    let particles: Particle[] = [];

    const make = (initial: boolean): Particle => ({
      x: Math.random() * width,
      y: initial ? Math.random() * height : height + 10,
      r: 0.6 + Math.random() * 1.8,
      vx: (Math.random() - 0.5) * 0.12,
      vy: 0.08 + Math.random() * 0.22,
      phase: Math.random() * Math.PI * 2,
      speed: 0.6 + Math.random() * 1.4,
      c: colors[Math.floor(Math.random() * colors.length)],
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(70, Math.max(24, (width * height) / 26000)));
      particles = Array.from({ length: count }, () => make(true));
    };

    const tick = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.y -= p.vy;
        p.x += p.vx + Math.sin(time / 1800 + p.phase) * 0.15;
        if (p.y < -10) Object.assign(p, make(false));
        const alpha = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin((time / 1000) * p.speed + p.phase));
        ctx.beginPath();
        ctx.fillStyle = `rgba(${p.c},${alpha})`;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(tick);
    };

    resize();
    raf = requestAnimationFrame(tick);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-[5]" aria-hidden="true" />;
}

export function ParticleField() {
  return (
    <div className="particle-field" aria-hidden="true">
      {Array.from({ length: 16 }, (_, index) => (
        <span key={index} />
      ))}
    </div>
  );
}

export function tiltCard(event: React.MouseEvent<HTMLElement>) {
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  const px = (event.clientX - rect.left) / rect.width - 0.5;
  const py = (event.clientY - rect.top) / rect.height - 0.5;
  el.style.setProperty("--rx", `${(-py * 6).toFixed(2)}deg`);
  el.style.setProperty("--ry", `${(px * 8).toFixed(2)}deg`);
}

export function resetTilt(event: React.MouseEvent<HTMLElement>) {
  event.currentTarget.style.removeProperty("--rx");
  event.currentTarget.style.removeProperty("--ry");
}

/* ---------- Brand ---------- */
export function BrandMark({
  compact = false,
  large = false,
  homeLabel = "Mood Food home",
  imageAlt = "Mood Food — Marinades, Kebabs, Curries",
}: {
  compact?: boolean;
  large?: boolean;
  homeLabel?: string;
  imageAlt?: string;
}) {
  const imageClass = large ? "h-[96px] w-auto sm:h-[116px]" : compact ? "h-[52px] w-auto" : "h-[58px] w-auto";
  return (
    <Link className={`flex items-center ${large ? "" : "h-[60px]"}`} href="/" aria-label={homeLabel}>
      <Image
        src="/brand/mood-food-logo-new.png"
        alt={imageAlt}
        width={956}
        height={768}
        className={imageClass}
        priority={!compact && !large}
      />
    </Link>
  );
}

export function FssaiMark({ label = "FSSAI State License", size = 128 }: { label?: string; size?: number }) {
  return (
    <span className="inline-flex shrink-0 items-center">
      <svg viewBox="0 0 160 62" width={size} height={Math.round((size * 62) / 160)} role="img" aria-label={label}>
        <ellipse cx="80" cy="24" rx="72" ry="22" fill="#fff" stroke="#c8c8c8" strokeWidth="1.5" />
        <text x="80" y="33" textAnchor="middle" fontFamily="Georgia, 'Times New Roman', serif" fontSize="29" fontStyle="italic" fill="#243c91">fssai</text>
        <path d="M124 12c5-7 11-7 15-6-2 6-7 10-15 9" fill="#268f58" />
        <path d="M137 5c1-3 3-4 5-5" fill="none" stroke="#df8b2f" strokeWidth="2" />
        <text x="80" y="59" textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="10" fontWeight="700" fill="#f6dc9a">FSSAI STATE LICENSE</text>
      </svg>
    </span>
  );
}

export function SectionHead({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center md:mb-12">
      <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.19em] text-[#a97b1e]">{eyebrow}</p>
      <h2 className="serif text-4xl leading-[1.08] text-[#4a2477] sm:text-5xl">{title}</h2>
      {text && <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-[#6e5a86]">{text}</p>}
    </div>
  );
}

export function HeritageArchitecture() {
  return (
    <svg className="heritage-architecture" viewBox="0 0 640 540" fill="none" aria-hidden="true">
      <circle cx="320" cy="355" r="220" fill="#6F1425" fillOpacity=".42" />
      <g stroke="#D8B75D" strokeLinecap="round" strokeLinejoin="round">
        <path d="M35 540V405h70v-44h42v44h54v-85c0-63 56-112 119-164 63 52 119 101 119 164v85h54v-44h42v44h70v135" strokeWidth="3" />
        <path d="M96 540V315c0-72 88-130 224-207 136 77 224 135 224 207v225" strokeWidth="3" />
        <path d="M126 540V319c0-57 83-111 194-174 111 63 194 117 194 174v221" strokeWidth="2.5" />
        <path d="M190 540V355c0-45 52-78 130-126 78 48 130 81 130 126v185" strokeWidth="3" />
        <path d="M224 540V382c0-31 34-57 96-96 62 39 96 65 96 96v158" strokeWidth="2.5" />
        <path d="M251 540V408c0-25 26-44 69-72 43 28 69 47 69 72v132" strokeWidth="2" />
        <path d="M95 426h95m260 0h95M96 454h94m260 0h94" strokeWidth="2" />
        <path d="M260 146c20-22 40-35 60-47 20 12 40 25 60 47h-120Zm12 0v19m96-19v19m-96 0h96" strokeWidth="2.5" />
        <path d="M320 99V76m-5 0a5 5 0 1 0 10 0 5 5 0 0 0-10 0Z" strokeWidth="2" />
        <path d="M38 540v-83c0-12 8-20 17-28 9 8 17 16 17 28v83m513 0v-83c0-12 8-20 17-28 9 8 17 16 17 28v83" strokeWidth="2" />
        <path d="M113 540v-67c0-10 6-16 13-22 7 6 13 12 13 22v67m372 0v-67c0-10 6-16 13-22 7 6 13 12 13 22v67" strokeWidth="2" />
        <path d="M145 540v-58c0-9 5-15 12-21 7 6 12 12 12 21v58m302 0v-58c0-9 5-15 12-21 7 6 12 12 12 21v58" strokeWidth="2" />
        <path d="M187 278l-23-8m-8 22-24-5m291-9 23-8m8 22 24-5M194 250l-16-15m284 15 16-15" strokeWidth="2" />
        <path d="M144 540h352" strokeWidth="4" />
      </g>
      <g fill="#D8B75D">
        <circle cx="320" cy="411" r="10" />
        <circle cx="120" cy="285" r="4" />
        <circle cx="520" cy="285" r="4" />
        <path d="m44 255 13-25 13 25-13 25-13-25Zm526 0 13-25 13 25-13 25-13-25Z" />
      </g>
      <path d="M57 280v50m526-50v50" stroke="#D8B75D" strokeDasharray="3 7" strokeLinecap="round" />
    </svg>
  );
}

export function AwadhiPot() {
  return (
    <svg className="hero-heritage-pot" viewBox="0 0 500 620" fill="none" aria-hidden="true">
      <circle cx="250" cy="362" r="205" fill="#6A1731" fillOpacity=".42" />
      <g stroke="#D8B75D" strokeLinecap="round" strokeLinejoin="round">
        <path d="M77 620V288c0-77 59-142 173-220 114 78 173 143 173 220v332" strokeWidth="3" />
        <path d="M97 620V290c0-64 54-122 153-190 99 68 153 126 153 190v330" strokeWidth="2" />
        <path d="M77 288c16-15 25-32 31-50 17 10 34 12 53 6 8-20 21-33 40-40 14-17 30-28 49-31 19 3 35 14 49 31 19 7 32 20 40 40 19 6 36 4 53-6 6 18 15 35 31 50" strokeWidth="2.5" />
        <path d="M105 295c14-12 21-25 27-40 15 8 30 9 44 3 8-16 18-27 34-32 11-13 23-21 40-23 17 2 29 10 40 23 16 5 26 16 34 32 14 6 29 5 44-3 6 15 13 28 27 40" strokeWidth="1.5" />
        <path d="M150 225l-20-21m240 21 20-21m-218-2-12-27m202 27 12-27m-161 7-5-31m130 31 5-31m-80 23v-37" strokeWidth="2" />
        <path d="M238 190v-27m-6 0a6 6 0 1 0 12 0 6 6 0 0 0-12 0Z" strokeWidth="2" />
        <path d="M132 364c38-20 78-30 118-30s80 10 118 30M112 401c44-21 90-32 138-32s94 11 138 32" strokeWidth="1.5" />
        <path d="M250 393c-14-18-14-35 0-51 14-16 14-32 0-49m-27 86c-11-14-11-27 0-40m54 40c11-14 11-27 0-40" strokeWidth="2.5" />
        <path d="M210 446c0-12 18-22 40-22s40 10 40 22v13H210v-13Z" fill="#B56C4B" strokeWidth="3" />
        <path d="M192 459h116l-13 23H205l-13-23Z" fill="#9E593D" strokeWidth="3" />
        <path d="M207 482h86l35 107c9 28-14 46-78 46s-87-18-78-46l35-107Z" fill="#A85F43" strokeWidth="3" />
        <path d="M207 482c25 12 61 12 86 0m-110 44c43 19 91 19 134 0m-142 39c49 20 101 20 150 0m-145 39c45 17 95 17 140 0" strokeWidth="2" />
        <path d="M170 620h160" strokeWidth="3" />
        <path d="M51 404v-92m398 92v-92m-6 0 6-14 6 14m-408 0 6-14 6 14" strokeWidth="2" />
        <path d="M118 252v-28m264 28v-28" strokeDasharray="3 7" strokeWidth="1.5" />
      </g>
      <g fill="#D8B75D">
        <circle cx="250" cy="393" r="9" />
        <path d="m45 225 12-22 12 22-12 22-12-22Zm386 0 12-22 12 22-12 22-12-22Z" />
      </g>
    </svg>
  );
}

"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";

interface Props {
  src: string;
  alt?: string;
  children: React.ReactNode;
}

export function HeroParallax({ src, alt = "", children }: Props) {
  const imgWrapRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) return;

    let rafId = 0;
    let lastScroll = -1;

    const apply = () => {
      const y = window.scrollY;
      if (y === lastScroll) {
        rafId = 0;
        return;
      }
      lastScroll = y;
      if (imgWrapRef.current) {
        // Image moves up slower than the page (parallax).
        imgWrapRef.current.style.transform = `translate3d(0, ${y * 0.35}px, 0) scale(1.08)`;
      }
      if (contentRef.current) {
        // Text fades and lifts subtly as you scroll past the hero.
        const progress = Math.min(1, y / 600);
        contentRef.current.style.opacity = String(1 - progress * 0.9);
        contentRef.current.style.transform = `translate3d(0, ${y * -0.12}px, 0)`;
      }
      rafId = 0;
    };

    const onScroll = () => {
      if (rafId === 0) rafId = requestAnimationFrame(apply);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    apply();
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      aria-label="Hero"
      className="relative h-[88vh] min-h-[600px] w-full overflow-hidden"
    >
      <div
        ref={imgWrapRef}
        className="absolute inset-0 will-change-transform"
        style={{ transform: "scale(1.08)" }}
      >
        <Image
          src={src}
          alt={alt}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        {/* Gradient overlay for legibility */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/30 to-black/80" />
      </div>

      <div
        ref={contentRef}
        className="relative z-10 mx-auto flex h-full max-w-5xl flex-col items-center justify-center px-4 text-center text-white will-change-transform"
      >
        {children}
      </div>

      {/* Scroll hint */}
      <div className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 text-white/70">
        <span className="block animate-bounce text-xs font-medium uppercase tracking-widest">
          Scroll
        </span>
      </div>
    </section>
  );
}

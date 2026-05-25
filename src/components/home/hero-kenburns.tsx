"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

interface Props {
  src: string;
  alt?: string;
  children: React.ReactNode;
}

// Cinematic hero: slow Ken Burns zoom, gentle parallax on scroll for the content.
export function HeroKenburns({ src, alt = "", children }: Props) {
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    let rafId = 0;
    const apply = () => {
      if (!contentRef.current) return;
      const y = window.scrollY;
      const progress = Math.min(1, y / 700);
      contentRef.current.style.opacity = String(1 - progress * 0.85);
      contentRef.current.style.transform = `translate3d(0, ${y * -0.18}px, 0)`;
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
      data-hero
      className="relative h-[100svh] min-h-[640px] w-full overflow-hidden bg-ink"
    >
      <div className="absolute inset-0 kenburns will-change-transform">
        <Image
          src={src}
          alt={alt}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
      </div>
      {/* Editorial dark gradient for legibility */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/20 to-black/75" />
      {/* Vignette */}
      <div className="absolute inset-0 [background:radial-gradient(ellipse_at_center,transparent_50%,rgba(0,0,0,0.5)_100%)]" />

      <div
        ref={contentRef}
        className="relative z-10 mx-auto flex h-full max-w-5xl flex-col items-center justify-center px-4 text-center text-white will-change-transform"
      >
        {children}
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2 text-white/80">
        <div className="flex flex-col items-center gap-2">
          <span className="tracked-md text-[10px] font-medium uppercase">
            Scroll to explore
          </span>
          <span className="h-8 w-px animate-pulse bg-white/60" />
        </div>
      </div>
    </section>
  );
}

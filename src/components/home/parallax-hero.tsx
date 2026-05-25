"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface Props {
  src: string;
  alt?: string;
  height?: "tall" | "medium" | "short";
  overlay?: "dark" | "light" | "soft";
  children: React.ReactNode;
  className?: string;
}

// Reusable parallax hero block — used on dashboards and other interior pages.
// Image moves at 0.4x scroll speed; content fades out subtly as user scrolls.
export function ParallaxHero({
  src,
  alt = "",
  height = "medium",
  overlay = "dark",
  children,
  className,
}: Props) {
  const imgRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) return;
    let raf = 0;
    let last = -1;

    const apply = () => {
      const y = window.scrollY;
      if (y === last) {
        raf = 0;
        return;
      }
      last = y;
      if (imgRef.current) {
        imgRef.current.style.transform = `translate3d(0, ${y * 0.4}px, 0) scale(1.08)`;
      }
      if (contentRef.current) {
        const progress = Math.min(1, y / 500);
        contentRef.current.style.opacity = String(1 - progress * 0.7);
        contentRef.current.style.transform = `translate3d(0, ${y * -0.12}px, 0)`;
      }
      raf = 0;
    };

    const onScroll = () => {
      if (raf === 0) raf = requestAnimationFrame(apply);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    apply();
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const heightClass =
    height === "tall"
      ? "h-[80svh] min-h-[520px]"
      : height === "medium"
        ? "h-[60svh] min-h-[440px]"
        : "h-[44svh] min-h-[340px]";

  const overlayClass =
    overlay === "dark"
      ? "bg-gradient-to-b from-black/40 via-black/30 to-black/80"
      : overlay === "soft"
        ? "bg-gradient-to-b from-black/25 via-black/20 to-black/60"
        : "bg-gradient-to-b from-black/15 via-black/10 to-black/40";

  return (
    <section
      aria-label="Hero"
      className={cn(
        "relative -mx-4 overflow-hidden bg-ink sm:-mx-0",
        heightClass,
        className
      )}
      data-hero
    >
      <div
        ref={imgRef}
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
        <div className={cn("absolute inset-0", overlayClass)} />
        {/* Vignette */}
        <div className="absolute inset-0 [background:radial-gradient(ellipse_at_center,transparent_45%,rgba(0,0,0,0.45)_100%)]" />
      </div>

      <div
        ref={contentRef}
        className="relative z-10 mx-auto flex h-full max-w-6xl items-end px-4 pb-12 text-white will-change-transform sm:pb-16"
      >
        <div>{children}</div>
      </div>
    </section>
  );
}

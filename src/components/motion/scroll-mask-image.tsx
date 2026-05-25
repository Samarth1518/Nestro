"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import Image, { type ImageProps } from "next/image";

interface Props extends Omit<ImageProps, "alt"> {
  alt?: string;
  className?: string;
}

// Image that gets revealed via an expanding mask as it enters the viewport.
// Combined with subtle scale + brightness.
export function ScrollMaskImage({
  src,
  alt = "",
  className,
  ...imgProps
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 90%", "end 60%"],
  });

  const clipPath = useTransform(
    scrollYProgress,
    [0, 1],
    ["inset(20% 30% 20% 30% round 20px)", "inset(0% 0% 0% 0% round 0px)"]
  );
  const scale = useTransform(scrollYProgress, [0, 1], [1.05, 1]);

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ clipPath, scale }}
    >
      <Image src={src} alt={alt} {...imgProps} />
    </motion.div>
  );
}

"use client";

import { usePathname } from "next/navigation";

// Reserves 4rem (header height) at the top of the page on every route
// except the homepage, where the hero handles its own positioning.
export function HeaderSpacer() {
  const pathname = usePathname();
  if (pathname === "/") return null;
  return <div className="h-16" aria-hidden="true" />;
}

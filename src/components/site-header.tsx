"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { usePathname } from "next/navigation";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const { data: session } = useSession();
  const user = session?.user;
  const pathname = usePathname();

  const [scrolled, setScrolled] = useState(false);
  const [hasHero, setHasHero] = useState(false);

  // Detect whether the current page renders a [data-hero] block at the top,
  // and whether we've scrolled past it. Re-check whenever the route changes.
  useEffect(() => {
    setScrolled(false);
    // Defer one frame so the page has had time to render its hero.
    const findHero = () => {
      const hero = document.querySelector("[data-hero]") as HTMLElement | null;
      if (!hero) {
        setHasHero(false);
        setScrolled(true); // Treat "no hero" as already past it.
        return;
      }
      setHasHero(true);
      const heroBottom = hero.offsetTop + hero.offsetHeight;
      const update = () => {
        // Solid once we're more than 80% past the hero
        setScrolled(window.scrollY > heroBottom - 80);
      };
      update();
      window.addEventListener("scroll", update, { passive: true });
      return () => window.removeEventListener("scroll", update);
    };
    const id = requestAnimationFrame(findHero);
    return () => cancelAnimationFrame(id);
  }, [pathname, user?.id]);

  const isTransparent = hasHero && !scrolled;

  return (
    <header
      className={cn(
        "fixed top-0 z-40 w-full transition-all duration-500",
        isTransparent
          ? "border-transparent bg-transparent text-white"
          : "border-b bg-background/90 backdrop-blur-md text-foreground"
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link
          href="/"
          className={cn(
            "tracked-wide font-serif text-lg font-medium uppercase transition-colors",
            isTransparent ? "text-white" : "text-foreground"
          )}
        >
          Nestro
        </Link>

        <nav className="flex items-center gap-1">
          <Link href="/search" className="hidden sm:inline-flex">
            <NavBtn isTransparent={isTransparent}>Browse</NavBtn>
          </Link>

          {user ? (
            <>
              {user.role === "owner" && (
                <>
                  <Link href="/owner" className="hidden sm:inline-flex">
                    <NavBtn isTransparent={isTransparent}>Manage</NavBtn>
                  </Link>
                  <Link href="/owner/inquiries" className="hidden sm:inline-flex">
                    <NavBtn isTransparent={isTransparent}>Inquiries</NavBtn>
                  </Link>
                </>
              )}
              <Link href="/wishlist" className="hidden sm:inline-flex">
                <NavBtn isTransparent={isTransparent}>Wishlist</NavBtn>
              </Link>
              <Link href="/account">
                <Button
                  variant="outline"
                  size="sm"
                  className={cn(
                    isTransparent &&
                      "border-white/40 bg-white/10 text-white hover:bg-white/20"
                  )}
                >
                  {user.name || user.email?.split("@")[0]}
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => signOut({ redirectTo: "/" })}
                className={cn(isTransparent && "text-white hover:bg-white/10")}
              >
                Sign out
              </Button>
            </>
          ) : (
            <>
              <Link href="/login">
                <NavBtn isTransparent={isTransparent}>Log in</NavBtn>
              </Link>
              <Link href="/signup">
                <Button
                  size="sm"
                  className={cn(
                    isTransparent
                      ? "bg-white text-foreground hover:bg-white/90"
                      : ""
                  )}
                >
                  Sign up
                </Button>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

function NavBtn({
  isTransparent,
  children,
}: {
  isTransparent: boolean;
  children: React.ReactNode;
}) {
  return (
    <Button
      variant="ghost"
      size="sm"
      className={cn(
        "transition-colors",
        isTransparent
          ? "text-white hover:bg-white/10 hover:text-white"
          : "text-foreground"
      )}
    >
      {children}
    </Button>
  );
}

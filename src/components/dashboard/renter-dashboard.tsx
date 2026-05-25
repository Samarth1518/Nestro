import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Heart, MapPin, Search, Inbox } from "lucide-react";

import { getRenterDashboardData } from "@/lib/dashboard/renter-stats";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CountUp } from "@/components/motion/count-up";
import { WordReveal } from "@/components/motion/word-reveal";
import { Reveal } from "@/components/home/reveal";
import { Magnetic } from "@/components/home/magnetic";
import { ParallaxHero } from "@/components/home/parallax-hero";
import { ListingCard } from "@/components/listings/listing-card";
import { SaveButton } from "@/components/listings/save-button";
import { formatINR, cn } from "@/lib/utils";
import { TYPE_LABELS } from "@/lib/listing-labels";

const RENTER_HERO_PHOTO =
  "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=2400&q=80";

interface Props {
  userId: string;
  userName: string;
}

export async function RenterDashboard({ userId, userName }: Props) {
  const data = await getRenterDashboardData(userId);
  const firstName = userName.split(" ")[0] || "there";

  return (
    <div className="pb-24">
      {/* Cinematic hero */}
      <ParallaxHero src={RENTER_HERO_PHOTO} height="medium" overlay="dark">
        <p className="tracked-md mb-4 text-xs font-medium uppercase text-white/75">
          Welcome back
        </p>
        <WordReveal
          as="h1"
          text={`Hello, ${firstName}.`}
          className="font-serif text-5xl font-light leading-tight sm:text-7xl"
        />
        <Reveal delay={200}>
          <p className="mt-4 max-w-xl text-sm text-white/85 sm:text-base">
            Pick up your search or see what's new this week.
          </p>
        </Reveal>

        <Reveal delay={350}>
          <form
            action="/search"
            method="get"
            className="mt-8 flex w-full max-w-xl flex-col gap-2 rounded-2xl bg-white/10 p-2 ring-1 ring-white/20 backdrop-blur-xl sm:flex-row sm:items-center"
          >
            <div className="flex flex-1 items-center gap-2 px-3">
              <Search className="h-4 w-4 text-white/70" />
              <input
                name="city"
                type="text"
                placeholder="Search by city…"
                className="h-11 w-full bg-transparent text-base text-white placeholder:text-white/60 outline-none"
              />
            </div>
            <Button
              type="submit"
              size="lg"
              className="h-11 bg-white text-foreground hover:bg-white/90"
            >
              Search
            </Button>
          </form>
        </Reveal>
      </ParallaxHero>

      {/* Quick stats strip below hero */}
      <section className="border-b bg-card">
        <div className="mx-auto grid max-w-6xl grid-cols-3 gap-6 px-4 py-8">
          <Stat label="Saved" value={data.counts.saved} />
          <Stat label="Awaiting reply" value={data.counts.inquiries.new} />
          <Stat label="Replied" value={data.counts.inquiries.replied} />
        </div>
      </section>

      {/* Saved listings carousel */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <Reveal>
          <div className="mb-8 flex items-end justify-between gap-6">
            <div>
              <p className="tracked-md mb-2 text-xs font-medium uppercase text-primary">
                <Heart className="mr-1.5 inline h-3 w-3 fill-current" />
                Saved
              </p>
              <h2 className="font-serif text-3xl font-light leading-tight sm:text-4xl">
                Your wishlist.
              </h2>
            </div>
            {data.savedListings.length > 0 && (
              <Link href="/wishlist">
                <Button variant="outline" size="sm">
                  View all
                  <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
                </Button>
              </Link>
            )}
          </div>
        </Reveal>

        {data.savedListings.length === 0 ? (
          <Reveal>
            <div className="rounded-2xl border border-dashed p-12 text-center">
              <Heart className="mx-auto h-8 w-8 text-muted-foreground/50" />
              <p className="mt-4 font-serif text-xl">Nothing saved yet.</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Tap the heart on any listing to save it for later.
              </p>
              <Link href="/search" className="mt-6 inline-block">
                <Button>Browse stays</Button>
              </Link>
            </div>
          </Reveal>
        ) : (
          <Reveal>
            <div className="-mx-4 overflow-x-auto px-4 [scrollbar-width:thin]">
              <div className="flex gap-4 pb-4 [scroll-snap-type:x_mandatory]">
                {data.savedListings.map((l) => (
                  <div
                    key={l._id}
                    className="w-72 flex-shrink-0 [scroll-snap-align:start]"
                  >
                    <ListingCard
                      listing={l}
                      rightSlot={
                        <SaveButton
                          listingId={l._id}
                          initiallySaved
                          authed
                          variant="icon"
                        />
                      }
                      className="transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                    />
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        )}
      </section>

      <div className="mx-auto max-w-6xl px-4">
        <div className="hairline" />
      </div>

      {/* Recommended */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <Reveal>
          <div className="mb-8 flex items-end justify-between gap-6">
            <div>
              <p className="tracked-md mb-2 text-xs font-medium uppercase text-primary">
                For you
              </p>
              <h2 className="font-serif text-3xl font-light leading-tight sm:text-4xl">
                Recommended stays.
              </h2>
            </div>
            <Link href="/search">
              <Button variant="outline" size="sm">
                Browse all
                <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </Reveal>

        {data.recommended.length === 0 ? (
          <Reveal>
            <div className="rounded-2xl border border-dashed p-12 text-center text-muted-foreground">
              <p className="font-serif text-xl text-foreground">
                Nothing new right now.
              </p>
              <p className="mt-2 text-sm">Owners are joining every week.</p>
            </div>
          </Reveal>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.recommended.map((l, idx) => (
              <Reveal key={l._id} delay={idx * 80}>
                <ListingCard
                  listing={l}
                  className="transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                />
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <div className="mx-auto max-w-6xl px-4">
        <div className="hairline" />
      </div>

      {/* My inquiries */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <Reveal>
          <div className="mb-8 flex items-end justify-between gap-6">
            <div>
              <p className="tracked-md mb-2 text-xs font-medium uppercase text-primary">
                <Inbox className="mr-1.5 inline h-3 w-3" />
                Inquiries
              </p>
              <h2 className="font-serif text-3xl font-light leading-tight sm:text-4xl">
                What you've reached out about.
              </h2>
            </div>
          </div>
        </Reveal>

        {data.myInquiries.length === 0 ? (
          <Reveal>
            <div className="rounded-2xl border border-dashed p-12 text-center">
              <Inbox className="mx-auto h-8 w-8 text-muted-foreground/50" />
              <p className="mt-4 font-serif text-xl">No inquiries sent yet.</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Find a place you like and tap "Send inquiry" to reach the owner.
              </p>
            </div>
          </Reveal>
        ) : (
          <div className="space-y-3">
            {data.myInquiries.map((inq, idx) => (
              <Reveal key={inq._id} delay={idx * 60}>
                <Link
                  href={inq.listing ? `/listings/${inq.listing._id}` : "#"}
                  className="group flex gap-4 rounded-xl border bg-card p-4 transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="relative h-20 w-28 flex-shrink-0 overflow-hidden rounded-md bg-muted">
                    {inq.listing?.cover ? (
                      <Image
                        src={inq.listing.cover}
                        alt=""
                        fill
                        sizes="112px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[10px] text-muted-foreground">
                        Removed
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="truncate text-sm font-medium">
                        {inq.listing?.title || "(Listing removed)"}
                      </h3>
                      <InquiryStatusPill status={inq.status} />
                    </div>
                    {inq.listing && (
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3" />
                        {inq.listing.locality}, {inq.listing.city}
                      </p>
                    )}
                    <p className="mt-2 line-clamp-1 text-sm text-foreground/85">
                      {inq.message}
                    </p>
                    <p className="mt-1.5 text-[11px] uppercase tracking-wider text-muted-foreground">
                      Sent {new Date(inq.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="tracked-md mb-2 text-[10px] font-medium uppercase text-muted-foreground">
        {label}
      </p>
      <div className="font-serif text-3xl font-light sm:text-4xl">
        <CountUp to={value} />
      </div>
    </div>
  );
}

function InquiryStatusPill({ status }: { status: "new" | "replied" | "closed" }) {
  const map = {
    new: { label: "Awaiting reply", styles: "bg-amber-100 text-amber-800" },
    replied: { label: "Owner replied", styles: "bg-primary/10 text-primary" },
    closed: { label: "Closed", styles: "bg-muted text-muted-foreground" },
  } as const;
  const { label, styles } = map[status];
  return (
    <span
      className={cn(
        "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium",
        styles
      )}
    >
      {label}
    </span>
  );
}

// Suppress unused-imports warnings.
void TYPE_LABELS;
void formatINR;
void Magnetic;

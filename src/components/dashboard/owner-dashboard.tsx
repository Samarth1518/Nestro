import Link from "next/link";
import Image from "next/image";
import {
  ArrowUpRight,
  Building2,
  Eye,
  Inbox,
  Sparkles,
  Plus,
  TrendingUp,
} from "lucide-react";

import { getOwnerDashboardData } from "@/lib/dashboard/owner-stats";
import { Button } from "@/components/ui/button";
import { CountUp } from "@/components/motion/count-up";
import { WordReveal } from "@/components/motion/word-reveal";
import { Reveal } from "@/components/home/reveal";
import { Magnetic } from "@/components/home/magnetic";
import { ParallaxHero } from "@/components/home/parallax-hero";
import { formatINR, cn } from "@/lib/utils";
import { STATUS_LABELS, TYPE_LABELS } from "@/lib/listing-labels";

const OWNER_HERO_PHOTO =
  "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=2400&q=80";

interface Props {
  ownerId: string;
  ownerName: string;
}

export async function OwnerDashboard({ ownerId, ownerName }: Props) {
  const data = await getOwnerDashboardData(ownerId);
  const firstName = ownerName.split(" ")[0] || "host";

  return (
    <>
      {/* Cinematic hero */}
      <ParallaxHero src={OWNER_HERO_PHOTO} height="medium" overlay="dark">
        <p className="tracked-md mb-4 text-xs font-medium uppercase text-white/75">
          Owner studio
        </p>
        <WordReveal
          as="h1"
          text={`Welcome back, ${firstName}.`}
          className="font-serif text-5xl font-light leading-tight sm:text-7xl"
        />
        <Reveal delay={200}>
          <p className="mt-4 max-w-xl text-sm text-white/80 sm:text-base">
            Here's how your listings are doing today.
          </p>
        </Reveal>
        <Reveal delay={350}>
          <div className="mt-7 flex flex-wrap gap-3">
            <Magnetic>
              <Link
                href="/owner/listings/new"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-medium text-foreground shadow-lg transition-colors hover:bg-white/90"
              >
                <Plus className="h-4 w-4" />
                New listing
              </Link>
            </Magnetic>
            <Magnetic>
              <Link
                href="/owner/inquiries"
                className="inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-white/10"
              >
                <Inbox className="h-4 w-4" />
                View inquiries
              </Link>
            </Magnetic>
          </div>
        </Reveal>
      </ParallaxHero>

      <div className="mx-auto max-w-6xl px-4 pb-24 pt-16">
        {/* Stat cards */}
        <div className="mb-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={Building2}
            label="Total listings"
            value={data.stats.totalListings}
            accent={`${data.stats.activeListings} active`}
          />
          <StatCard
            icon={Eye}
            label="Total views"
            value={data.stats.totalViews}
            accent="all time"
          />
          <StatCard
            icon={Inbox}
            label="Inquiries (7d)"
            value={data.stats.newInquiriesThisWeek}
            accent={`${data.stats.totalInquiries} total`}
          />
          <StatCard
            icon={TrendingUp}
            label="Occupancy"
            value={
              data.stats.totalListings === 0
                ? 0
                : Math.round((data.occupancy.active / data.stats.totalListings) * 100)
            }
            suffix="%"
            accent={`${data.occupancy.occupied} occupied · ${data.occupancy.inactive} inactive`}
          />
        </div>

        {/* Create-listing hero (now redundant — keep but soften) */}
      <Reveal>
        <section className="mb-16 overflow-hidden rounded-2xl border bg-ink text-ink-foreground">
          <div className="grid items-stretch lg:grid-cols-[1.1fr_1fr]">
            <div className="p-8 sm:p-12">
              <p className="tracked-md mb-3 text-xs font-medium uppercase text-ink-foreground/65">
                <Sparkles className="mr-1.5 inline h-3 w-3" />
                Create a listing
              </p>
              <h2 className="font-serif text-3xl font-light leading-tight sm:text-4xl">
                Got an empty room?
                <br />
                <em className="not-italic text-ink-foreground/80">List it in 4 minutes.</em>
              </h2>
              <p className="mt-4 max-w-md text-sm text-ink-foreground/75">
                Add photos, set facilities, define audience — renters reach you directly.
                No brokerage. No commissions.
              </p>
              <div className="mt-7">
                <Magnetic>
                  <Link
                    href="/owner/listings/new"
                    className="inline-flex items-center gap-2 rounded-full bg-ink-foreground px-6 py-3 text-sm font-medium text-ink shadow-lg transition-colors hover:bg-ink-foreground/90"
                  >
                    <Plus className="h-4 w-4" />
                    New listing
                  </Link>
                </Magnetic>
              </div>
            </div>
            <div className="relative hidden min-h-[260px] lg:block">
              {data.listings[0]?.images[0] ? (
                <Image
                  src={data.listings[0].images[0].url}
                  alt=""
                  fill
                  sizes="50vw"
                  className="object-cover opacity-90"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-ink-foreground/40">
                  Your future listings preview here
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-l from-transparent via-transparent to-ink/30" />
            </div>
          </div>
        </section>
      </Reveal>

      {/* Performance insights */}
      {data.topByViews.length > 0 && (
        <section className="mb-16">
          <Reveal>
            <div className="mb-8 flex items-end justify-between">
              <div>
                <p className="tracked-md mb-2 text-xs font-medium uppercase text-primary">
                  Performance
                </p>
                <h2 className="font-serif text-3xl font-light leading-tight sm:text-4xl">
                  Your top listings.
                </h2>
              </div>
              <Link
                href="/owner/listings/new"
                className="hidden text-sm uppercase tracking-wider text-muted-foreground hover:text-primary sm:inline-flex"
              >
                Add another →
              </Link>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="rounded-2xl border bg-card p-6 sm:p-8">
              <ViewsBarChart rows={data.topByViews} />
            </div>
          </Reveal>
        </section>
      )}

      {/* Recent inquiries */}
      <section className="mb-16">
        <Reveal>
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="tracked-md mb-2 text-xs font-medium uppercase text-primary">
                Inbox
              </p>
              <h2 className="font-serif text-3xl font-light leading-tight sm:text-4xl">
                Recent inquiries.
              </h2>
            </div>
            <Link href="/owner/inquiries">
              <Button variant="outline" size="sm">
                View all
                <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </Reveal>

        {data.recentInquiries.length === 0 ? (
          <Reveal>
            <div className="rounded-2xl border border-dashed p-12 text-center">
              <Inbox className="mx-auto h-8 w-8 text-muted-foreground/50" />
              <p className="mt-4 font-serif text-xl">No inquiries yet.</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Once renters reach out, you'll see their messages here.
              </p>
            </div>
          </Reveal>
        ) : (
          <div className="space-y-3">
            {data.recentInquiries.map((inq, idx) => (
              <Reveal key={inq._id} delay={idx * 60}>
                <div className="group flex gap-4 rounded-xl border bg-card p-4 transition-shadow hover:shadow-sm">
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary">
                    {inq.renter?.name?.[0]?.toUpperCase() ||
                      inq.renter?.email?.[0]?.toUpperCase() ||
                      "?"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="truncate text-sm font-medium">
                        {inq.renter?.name || "Anonymous"}{" "}
                        <span className="text-xs text-muted-foreground">
                          · {inq.renter?.email}
                        </span>
                      </p>
                      <InquiryStatusPill status={inq.status} />
                    </div>
                    {inq.listing && (
                      <Link
                        href={`/listings/${inq.listing._id}`}
                        className="mt-0.5 inline-block text-xs text-muted-foreground hover:text-primary hover:underline"
                      >
                        re: {inq.listing.title}
                      </Link>
                    )}
                    <p className="mt-2 line-clamp-2 text-sm text-foreground/85">
                      {inq.message}
                    </p>
                    <p className="mt-2 text-[11px] uppercase tracking-wider text-muted-foreground">
                      {new Date(inq.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {/* Your listings */}
      <section>
        <Reveal>
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="tracked-md mb-2 text-xs font-medium uppercase text-primary">
                Library
              </p>
              <h2 className="font-serif text-3xl font-light leading-tight sm:text-4xl">
                Your listings.
              </h2>
            </div>
            <Link href="/owner">
              <Button variant="outline" size="sm">
                Manage all
              </Button>
            </Link>
          </div>
        </Reveal>

        {data.listings.length === 0 ? (
          <Reveal>
            <div className="rounded-2xl border border-dashed p-12 text-center">
              <Building2 className="mx-auto h-8 w-8 text-muted-foreground/50" />
              <p className="mt-4 font-serif text-xl">No listings yet.</p>
              <Link href="/owner/listings/new" className="mt-6 inline-block">
                <Button>Create your first</Button>
              </Link>
            </div>
          </Reveal>
        ) : (
          <div className="space-y-3">
            {data.listings.slice(0, 6).map((l, idx) => (
              <Reveal key={l._id} delay={idx * 40}>
                <Link
                  href={`/owner/listings/${l._id}/edit`}
                  className="flex gap-4 rounded-xl border bg-card p-3 transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="relative h-20 w-28 flex-shrink-0 overflow-hidden rounded-md bg-muted">
                    {l.images[0] ? (
                      <Image
                        src={l.images[0].url}
                        alt=""
                        fill
                        sizes="112px"
                        className="object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-sm font-medium">{l.title}</h3>
                      <StatusPill status={l.status as "active" | "occupied" | "inactive"} />
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {TYPE_LABELS[l.type as keyof typeof TYPE_LABELS]} · {l.locality},{" "}
                      {l.city}
                    </p>
                    <div className="mt-2 flex items-baseline gap-3 text-xs">
                      <span className="font-semibold">{formatINR(l.rent)}</span>
                      <span className="text-muted-foreground">·</span>
                      <span className="text-muted-foreground">
                        {l.viewCount} view{l.viewCount === 1 ? "" : "s"}
                      </span>
                      <span className="text-muted-foreground">·</span>
                      <span className="text-muted-foreground">
                        {l.inquiryCount} inquir{l.inquiryCount === 1 ? "y" : "ies"}
                      </span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </section>
      </div>
    </>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  accent,
  suffix,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  accent?: string;
  suffix?: string;
}) {
  return (
    <Reveal>
      <div className="rounded-2xl border bg-card p-5 transition-all hover:-translate-y-1 hover:shadow-md">
        <div className="mb-3 flex items-center justify-between">
          <p className="tracked-md text-[11px] font-medium uppercase text-muted-foreground">
            {label}
          </p>
          <Icon className="h-4 w-4 text-primary/60" />
        </div>
        <div className="font-serif text-4xl font-light">
          <CountUp to={value} suffix={suffix} />
        </div>
        {accent && (
          <p className="mt-2 text-xs text-muted-foreground">{accent}</p>
        )}
      </div>
    </Reveal>
  );
}

function StatusPill({ status }: { status: "active" | "occupied" | "inactive" }) {
  const styles = {
    active: "bg-primary/10 text-primary",
    occupied: "bg-amber-100 text-amber-800",
    inactive: "bg-muted text-muted-foreground",
  } as const;
  return (
    <span
      className={cn(
        "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium",
        styles[status]
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}

function InquiryStatusPill({ status }: { status: "new" | "replied" | "closed" }) {
  const map = {
    new: { label: "New", styles: "bg-amber-100 text-amber-800" },
    replied: { label: "Replied", styles: "bg-primary/10 text-primary" },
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

function ViewsBarChart({
  rows,
}: {
  rows: { _id: string; title: string; views: number; inquiries: number }[];
}) {
  const max = Math.max(1, ...rows.map((r) => r.views));
  return (
    <div className="space-y-4">
      {rows.map((r, idx) => {
        const pct = (r.views / max) * 100;
        return (
          <div key={r._id}>
            <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
              <Link
                href={`/listings/${r._id}`}
                className="truncate font-medium hover:text-primary hover:underline"
              >
                {r.title}
              </Link>
              <span className="shrink-0 text-xs text-muted-foreground">
                {r.views} view{r.views === 1 ? "" : "s"} · {r.inquiries} inquir
                {r.inquiries === 1 ? "y" : "ies"}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all duration-1000 ease-out"
                style={{
                  width: `${pct}%`,
                  animationDelay: `${idx * 80}ms`,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

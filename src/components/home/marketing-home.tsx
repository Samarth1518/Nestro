import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Sparkles } from "lucide-react";

import { connectMongoose } from "@/lib/mongoose";
import { Listing, type IListing } from "@/models/Listing";
import { ListingCard } from "@/components/listings/listing-card";
import { Button } from "@/components/ui/button";
import { HeroKenburns } from "@/components/home/hero-kenburns";
import { Reveal } from "@/components/home/reveal";
import { Marquee } from "@/components/home/marquee";
import { Magnetic } from "@/components/home/magnetic";

const HERO_PHOTO =
  "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=2400&q=80";

const EDITORIAL_PHOTO =
  "https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=1600&q=80";

const CITIES: { name: string; tagline: string; photo: string }[] = [
  {
    name: "Bengaluru",
    tagline: "Tech hub · student favourite",
    photo:
      "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "Hyderabad",
    tagline: "Affordable · growing fast",
    photo:
      "https://images.unsplash.com/photo-1572445271230-a78b5944a659?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "Pune",
    tagline: "College town meets industry",
    photo:
      "https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "Chennai",
    tagline: "Coastal · well-connected",
    photo:
      "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=80",
  },
];

const QUICK_FILTERS = [
  { label: "PGs", href: "/search?type=pg" },
  { label: "Temporary stays", href: "/search?type=temporary_stay" },
  { label: "Under ₹8k", href: "/search?rentMax=8000" },
  { label: "Shared rooms", href: "/search?type=shared_room" },
  { label: "For interns", href: "/search?audienceTags=intern" },
  { label: "For students", href: "/search?audienceTags=student" },
];

export default async function MarketingHome() {
  await connectMongoose();
  const featured = (await Listing.find({ status: "active" })
    .sort({ createdAt: -1 })
    .limit(6)
    .select("title type rent city locality images gender")
    .lean()) as unknown as IListing[];

  const cityCounts = await Listing.aggregate<{ _id: string; count: number }>([
    { $match: { status: "active" } },
    { $group: { _id: "$city", count: { $sum: 1 } } },
  ]);
  const countByCity = new Map(cityCounts.map((c) => [c._id, c.count]));

  return (
    <>
      <HeroKenburns src={HERO_PHOTO} alt="Modern apartment with city view">
        <p className="tracked-wide mb-8 font-serif text-xs font-medium uppercase">
          N · E · S · T · R · O
        </p>
        <h1 className="text-balance font-serif text-6xl font-light leading-[0.95] tracking-tight sm:text-8xl">
          A trusted home,
          <br />
          <em className="not-italic text-white/90">in a city new to you.</em>
        </h1>
        <p className="mt-7 max-w-xl text-balance text-base font-light leading-relaxed text-white/85 sm:text-lg">
          Broker-free PGs, shared rooms, and temporary stays for students, interns &
          young professionals.
        </p>

        <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row">
          <Magnetic>
            <Link
              href="/search"
              className="inline-flex items-center gap-3 rounded-full bg-white px-7 py-3.5 text-sm font-medium text-foreground shadow-lg transition-colors hover:bg-white/90"
            >
              Browse stays
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Magnetic>
          <Magnetic>
            <Link
              href="/signup"
              className="inline-flex items-center gap-3 rounded-full border border-white/40 px-7 py-3.5 text-sm font-medium text-white transition-colors hover:bg-white/10"
            >
              List your property
            </Link>
          </Magnetic>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-center gap-x-10 gap-y-3 text-xs text-white/75">
          <span className="tracked-md uppercase">Verified owners</span>
          <span className="text-white/30">·</span>
          <span className="tracked-md uppercase">No hidden fees</span>
          <span className="text-white/30">·</span>
          <span className="tracked-md uppercase">Built for relocations</span>
        </div>
      </HeroKenburns>

      {/* Marquee of cities — high-contrast editorial breakpoint */}
      <section className="relative overflow-hidden border-y bg-background py-10">
        <Marquee
          items={[
            "BENGALURU",
            "HYDERABAD",
            "PUNE",
            "CHENNAI",
            "MUMBAI",
            "DELHI NCR",
            "GURUGRAM",
            "AHMEDABAD",
          ]}
        />
      </section>

      {/* Editorial 2-up */}
      <section className="mx-auto max-w-6xl px-4 py-32">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <div className="relative aspect-[4/5] overflow-hidden rounded-sm">
              <Image
                src={EDITORIAL_PHOTO}
                alt="Interior of a cozy stay"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div>
              <p className="tracked-md mb-5 text-xs font-medium uppercase text-primary">
                Why Nestro
              </p>
              <h2 className="font-serif text-4xl font-light leading-tight sm:text-5xl">
                Built for the way modern relocations actually happen.
              </h2>
              <p className="mt-6 text-base leading-relaxed text-muted-foreground">
                You're new to the city. Maybe it's your first internship, maybe it's
                your first job, maybe it's a year-long course. You don't want a broker,
                you don't want a year-long lease, and you don't want to spend three
                weekends walking past TO-LET boards. Nestro is the platform we wish
                we'd had — built around trust, stay duration, lifestyle, and the people
                you'd actually share a place with.
              </p>
              <Magnetic>
                <Link
                  href="/search"
                  className="mt-8 inline-flex items-center gap-2 border-b border-foreground/60 pb-1 text-sm font-medium uppercase tracking-wider transition-colors hover:border-primary hover:text-primary"
                >
                  Start your search
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Magnetic>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Cities */}
      <section className="mx-auto max-w-6xl px-4 py-24">
        <Reveal>
          <div className="mb-12 flex items-end justify-between gap-6">
            <div>
              <p className="tracked-md mb-3 text-xs font-medium uppercase text-primary">
                Destinations
              </p>
              <h2 className="font-serif text-4xl font-light leading-tight sm:text-5xl">
                Find your city.
              </h2>
            </div>
            <Link
              href="/search"
              className="hidden text-sm tracking-wider uppercase text-foreground/70 transition-colors hover:text-primary sm:inline-flex"
            >
              View all stays →
            </Link>
          </div>
        </Reveal>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CITIES.map((city, idx) => {
            const count = countByCity.get(city.name) ?? 0;
            return (
              <Reveal key={city.name} delay={idx * 100}>
                <Link
                  href={`/search?city=${encodeURIComponent(city.name)}`}
                  className="group relative block aspect-[3/4] overflow-hidden rounded-sm bg-muted"
                >
                  <Image
                    src={city.photo}
                    alt={city.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent transition-opacity group-hover:from-black/95" />
                  <div className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white opacity-0 backdrop-blur-md transition-all duration-500 group-hover:opacity-100">
                    <ArrowUpRight className="h-4 w-4" />
                  </div>
                  <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                    <h3 className="font-serif text-2xl font-light">{city.name}</h3>
                    <p className="mt-1 text-xs text-white/75">{city.tagline}</p>
                    <p className="tracked-md mt-4 text-[10px] font-medium uppercase text-white/65">
                      {count > 0
                        ? `${count} stay${count === 1 ? "" : "s"} available`
                        : "Coming soon"}
                    </p>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4">
        <div className="hairline" />
      </div>

      {/* Latest listings */}
      <section className="mx-auto max-w-6xl px-4 py-24">
        {featured.length === 0 ? (
          <Reveal>
            <div className="rounded-sm border bg-card p-16 text-center">
              <p className="tracked-md text-xs uppercase text-primary">Arriving soon</p>
              <h2 className="mt-3 font-serif text-3xl font-light sm:text-4xl">
                Owners are joining every week.
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground">
                Be among the first to list a place, or check back to browse new
                stays.
              </p>
              <div className="mt-8 flex items-center justify-center gap-3">
                <Link href="/signup">
                  <Button size="lg">List a property</Button>
                </Link>
                <Link href="/search">
                  <Button variant="outline" size="lg">
                    Browse all
                  </Button>
                </Link>
              </div>
            </div>
          </Reveal>
        ) : (
          <>
            <Reveal>
              <div className="mb-12 flex items-end justify-between gap-6">
                <div>
                  <p className="tracked-md mb-3 text-xs font-medium uppercase text-primary">
                    Latest
                  </p>
                  <h2 className="font-serif text-4xl font-light leading-tight sm:text-5xl">
                    Freshly listed stays.
                  </h2>
                </div>
                <Link
                  href="/search"
                  className="hidden text-sm tracking-wider uppercase text-foreground/70 transition-colors hover:text-primary sm:inline-flex"
                >
                  View all →
                </Link>
              </div>
            </Reveal>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((l, idx) => (
                <Reveal key={l._id.toString()} delay={idx * 80}>
                  <ListingCard
                    listing={{
                      _id: l._id.toString(),
                      title: l.title,
                      type: l.type,
                      rent: l.rent,
                      city: l.city,
                      locality: l.locality,
                      gender: l.gender,
                      images: l.images.map((i) => ({
                        url: i.url,
                        publicId: i.publicId,
                      })),
                    }}
                    className="transition-all duration-500 hover:-translate-y-1 hover:shadow-xl"
                  />
                </Reveal>
              ))}
            </div>

            <div className="mt-12 text-center sm:hidden">
              <Link href="/search">
                <Button variant="outline" size="lg">
                  View all listings
                </Button>
              </Link>
            </div>
          </>
        )}
      </section>

      {/* Quick filters as an editorial strip */}
      <section className="border-t bg-card py-16">
        <div className="mx-auto max-w-6xl px-4">
          <Reveal>
            <p className="tracked-md mb-6 text-xs font-medium uppercase text-primary">
              Quick filters
            </p>
            <div className="flex flex-wrap gap-2">
              {QUICK_FILTERS.map((f) => (
                <Link
                  key={f.label}
                  href={f.href}
                  className="rounded-full border bg-background px-5 py-2.5 text-sm transition-all hover:-translate-y-0.5 hover:border-primary hover:bg-primary/5 hover:shadow-sm"
                >
                  {f.label}
                </Link>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Owner CTA — image side */}
      <section className="bg-ink text-ink-foreground">
        <div className="mx-auto grid max-w-6xl items-stretch lg:grid-cols-2">
          <Reveal className="relative aspect-[4/3] overflow-hidden lg:aspect-auto">
            <Image
              src={CITIES[0].photo}
              alt=""
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover opacity-90 transition-transform duration-[1500ms] ease-out hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-ink/40 via-transparent to-ink/40" />
          </Reveal>

          <Reveal delay={120}>
            <div className="flex h-full flex-col justify-center px-6 py-20 sm:px-12 lg:px-16">
              <p className="tracked-md mb-4 text-xs font-medium uppercase text-ink-foreground/70">
                <Sparkles className="mr-2 inline h-3 w-3" />
                For property owners
              </p>
              <h2 className="font-serif text-4xl font-light leading-tight sm:text-5xl">
                Own a place? <br />
                <em className="not-italic text-ink-foreground/85">List it free.</em>
              </h2>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-foreground/75">
                No commissions, no broker dance — just renters reaching you directly.
                Photos, pricing, rules, audience — all in your control.
              </p>
              <div className="mt-8">
                <Magnetic>
                  <Link
                    href="/signup"
                    className="inline-flex items-center gap-2 rounded-full bg-ink-foreground px-7 py-3.5 text-sm font-medium text-ink shadow-lg transition-colors hover:bg-ink-foreground/90"
                  >
                    Become a host
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </Magnetic>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

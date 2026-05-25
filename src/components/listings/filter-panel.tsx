"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition, useEffect } from "react";
import { Filter, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ChipToggle } from "@/components/ui/chip-toggle";
import {
  AUDIENCE_TAGS,
  DURATION_TYPES,
  FACILITIES,
  GENDERS,
  LISTING_TYPES,
} from "@/lib/listing-enums";
import {
  AUDIENCE_LABELS,
  DURATION_LABELS,
  FACILITY_LABELS,
  GENDER_LABELS,
  TYPE_LABELS,
} from "@/lib/listing-labels";
import { cn } from "@/lib/utils";

type Multi = "type" | "audienceTags" | "facilities";
type Single = "gender" | "durationType";

export function FilterPanel({ resultCount }: { resultCount: number }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();
  const [mobileOpen, setMobileOpen] = useState(false);

  const get = (k: string) => searchParams.get(k) ?? "";
  const getMulti = (k: Multi) =>
    (searchParams.get(k) ?? "").split(",").filter(Boolean);
  const getSingle = (k: Single) => searchParams.get(k) ?? "";

  const [city, setCity] = useState(get("city"));
  const [rentMax, setRentMax] = useState(get("rentMax"));

  // Re-sync local input state if the URL changes externally (back/forward).
  useEffect(() => {
    setCity(get("city"));
    setRentMax(get("rentMax"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  function update(patch: Record<string, string | string[] | null>) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === "" || (Array.isArray(v) && v.length === 0)) {
        next.delete(k);
      } else if (Array.isArray(v)) {
        next.set(k, v.join(","));
      } else {
        next.set(k, v);
      }
    }
    next.delete("page"); // reset paging on filter change
    startTransition(() => {
      router.push(`/search?${next.toString()}`);
    });
  }

  function toggleMulti(key: Multi, value: string) {
    const current = getMulti(key);
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    update({ [key]: next });
  }

  function toggleSingle(key: Single, value: string) {
    // Tap to select, tap again to clear.
    update({ [key]: getSingle(key) === value ? null : value });
  }

  const activeCount =
    (get("city") ? 1 : 0) +
    (get("rentMax") ? 1 : 0) +
    getMulti("type").length +
    (getSingle("gender") ? 1 : 0) +
    (getSingle("durationType") ? 1 : 0) +
    getMulti("audienceTags").length +
    getMulti("facilities").length;

  const panel = (
    <div className="space-y-6">
      <Section title="City">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            update({ city: city || null });
          }}
          className="flex gap-2"
        >
          <Input
            placeholder="e.g. Bengaluru"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
          <Button type="submit" variant="outline" size="sm">
            Apply
          </Button>
        </form>
      </Section>

      <Section title="Budget (₹/mo)">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            update({ rentMax: rentMax || null });
          }}
        >
          <div className="flex gap-2">
            <Input
              type="number"
              inputMode="numeric"
              step={500}
              min={0}
              placeholder="Max rent"
              value={rentMax}
              onChange={(e) => setRentMax(e.target.value)}
            />
            <Button type="submit" variant="outline" size="sm">
              Apply
            </Button>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {[5000, 8000, 12000, 18000].map((v) => (
              <ChipToggle
                key={v}
                active={rentMax === String(v)}
                onClick={() => {
                  setRentMax(String(v));
                  update({ rentMax: String(v) });
                }}
              >
                ≤ ₹{v / 1000}k
              </ChipToggle>
            ))}
          </div>
        </form>
      </Section>

      <Section title="Property type">
        <div className="flex flex-wrap gap-2">
          {LISTING_TYPES.map((t) => (
            <ChipToggle
              key={t}
              active={getMulti("type").includes(t)}
              onClick={() => toggleMulti("type", t)}
            >
              {TYPE_LABELS[t]}
            </ChipToggle>
          ))}
        </div>
      </Section>

      <Section title="Stay duration">
        <div className="flex flex-wrap gap-2">
          {DURATION_TYPES.map((d) => (
            <ChipToggle
              key={d}
              active={getSingle("durationType") === d}
              onClick={() => toggleSingle("durationType", d)}
            >
              {DURATION_LABELS[d]}
            </ChipToggle>
          ))}
        </div>
      </Section>

      <Section title="Gender">
        <div className="flex flex-wrap gap-2">
          {GENDERS.map((g) => (
            <ChipToggle
              key={g}
              active={getSingle("gender") === g}
              onClick={() => toggleSingle("gender", g)}
            >
              {GENDER_LABELS[g]}
            </ChipToggle>
          ))}
        </div>
      </Section>

      <Section title="Best for">
        <div className="flex flex-wrap gap-2">
          {AUDIENCE_TAGS.map((tag) => (
            <ChipToggle
              key={tag}
              active={getMulti("audienceTags").includes(tag)}
              onClick={() => toggleMulti("audienceTags", tag)}
            >
              {AUDIENCE_LABELS[tag]}
            </ChipToggle>
          ))}
        </div>
      </Section>

      <Section title="Facilities">
        <div className="flex flex-wrap gap-2">
          {FACILITIES.map((f) => (
            <ChipToggle
              key={f}
              active={getMulti("facilities").includes(f)}
              onClick={() => toggleMulti("facilities", f)}
            >
              {FACILITY_LABELS[f]}
            </ChipToggle>
          ))}
        </div>
      </Section>

      {activeCount > 0 && (
        <Button
          variant="ghost"
          className="w-full"
          onClick={() => router.push("/search")}
        >
          <X className="mr-2 h-4 w-4" />
          Clear all filters
        </Button>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop */}
      <aside className="hidden md:block md:w-72 md:flex-shrink-0">
        <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pb-6 pr-2">
          {panel}
        </div>
      </aside>

      {/* Mobile trigger */}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setMobileOpen(true)}
        className="md:hidden"
      >
        <Filter className="mr-2 h-4 w-4" />
        Filters
        {activeCount > 0 && (
          <span className="ml-2 rounded-full bg-primary px-1.5 text-xs text-primary-foreground">
            {activeCount}
          </span>
        )}
      </Button>

      {/* Mobile bottom sheet */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <div
            className={cn(
              "absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-2xl border-t bg-background p-5"
            )}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Filters</h2>
              <button
                onClick={() => setMobileOpen(false)}
                className="rounded-md p-1 text-muted-foreground hover:bg-accent"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {panel}
            <div className="sticky bottom-0 -mx-5 mt-6 border-t bg-background p-4">
              <Button className="w-full" onClick={() => setMobileOpen(false)}>
                Show {resultCount} result{resultCount === 1 ? "" : "s"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Label className="mb-2 block text-sm">{title}</Label>
      {children}
    </div>
  );
}

import Link from "next/link";

import { searchListings } from "@/lib/listings/search";
import { ListingCard } from "@/components/listings/listing-card";
import { FilterPanel } from "@/components/listings/filter-panel";
import { SortDropdown } from "@/components/listings/sort-dropdown";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Browse stays" };
export const dynamic = "force-dynamic";

type Search = Record<string, string | string[] | undefined>;

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const sp = await searchParams;
  const flat: Record<string, string | undefined> = {};
  for (const [k, v] of Object.entries(sp)) {
    flat[k] = Array.isArray(v) ? v.join(",") : v;
  }

  const result = await searchListings(flat);
  if (!result.ok) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <p className="text-sm text-destructive">Invalid search parameters.</p>
      </div>
    );
  }

  const sort = result.params.sort;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Find your next stay</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {result.total} active listing{result.total === 1 ? "" : "s"}
          </p>
        </div>

        <SortDropdown current={sort} />
      </div>

      <div className="flex gap-8">
        <FilterPanel resultCount={result.total} />

        <div className="flex-1">
          {result.listings.length === 0 ? (
            <div className="rounded-lg border border-dashed p-12 text-center">
              <h2 className="text-lg font-semibold">No matches yet</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Try widening your filters, or check back soon — new owners join every day.
              </p>
            </div>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {result.listings.map((l) => (
                  <ListingCard key={l._id} listing={l} />
                ))}
              </div>
              <Pagination
                page={result.page}
                totalPages={result.totalPages}
                searchParams={flat}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Pagination({
  page,
  totalPages,
  searchParams,
}: {
  page: number;
  totalPages: number;
  searchParams: Record<string, string | undefined>;
}) {
  if (totalPages <= 1) return null;
  function buildUrl(p: number) {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(searchParams)) {
      if (v !== undefined && v !== "" && k !== "page") params.set(k, v);
    }
    if (p > 1) params.set("page", String(p));
    const s = params.toString();
    return s ? `/search?${s}` : "/search";
  }
  return (
    <div className="mt-8 flex items-center justify-center gap-2">
      <Link href={buildUrl(Math.max(1, page - 1))} aria-disabled={page === 1}>
        <Button variant="outline" size="sm" disabled={page === 1}>
          Previous
        </Button>
      </Link>
      <span className="px-3 text-sm text-muted-foreground">
        Page {page} of {totalPages}
      </span>
      <Link href={buildUrl(Math.min(totalPages, page + 1))} aria-disabled={page === totalPages}>
        <Button variant="outline" size="sm" disabled={page === totalPages}>
          Next
        </Button>
      </Link>
    </div>
  );
}

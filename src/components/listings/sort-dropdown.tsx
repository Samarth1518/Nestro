"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { SORT_OPTIONS, type SortOption } from "@/lib/validators/search";

const LABELS: Record<SortOption, string> = {
  recent: "Newest first",
  price_asc: "Price: low to high",
  price_desc: "Price: high to low",
};

export function SortDropdown({ current }: { current: SortOption }) {
  const router = useRouter();
  const sp = useSearchParams();

  function onChange(next: string) {
    const params = new URLSearchParams(sp.toString());
    params.delete("page");
    if (next === "recent") params.delete("sort");
    else params.set("sort", next);
    router.push(`/search?${params.toString()}`);
  }

  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="text-muted-foreground">Sort:</span>
      <select
        value={current}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-md border bg-background px-2 py-1.5 text-sm"
      >
        {SORT_OPTIONS.map((s) => (
          <option key={s} value={s}>
            {LABELS[s]}
          </option>
        ))}
      </select>
    </div>
  );
}

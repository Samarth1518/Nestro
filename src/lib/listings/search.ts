import type { SortOrder } from "mongoose";
import { Listing } from "@/models/Listing";
import { connectMongoose } from "@/lib/mongoose";
import { searchSchema, type SearchParams } from "@/lib/validators/search";

function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildQuery(p: SearchParams): Record<string, unknown> {
  const q: Record<string, unknown> = { status: "active" };
  if (p.q) q.$text = { $search: p.q };
  if (p.city) q.city = { $regex: `^${escapeRegex(p.city)}$`, $options: "i" };
  if (p.locality) q.locality = { $regex: escapeRegex(p.locality), $options: "i" };
  if (p.type.length) q.type = { $in: p.type };
  if (p.gender.length) q.gender = { $in: p.gender };
  if (p.durationType.length) q.durationType = { $in: p.durationType };
  if (p.audienceTags.length) q.audienceTags = { $in: p.audienceTags };
  if (p.facilities.length) q.facilities = { $all: p.facilities };
  if (p.rentMin !== undefined || p.rentMax !== undefined) {
    const r: Record<string, number> = {};
    if (p.rentMin !== undefined) r.$gte = p.rentMin;
    if (p.rentMax !== undefined) r.$lte = p.rentMax;
    q.rent = r;
  }
  return q;
}

export async function searchListings(rawInput: Record<string, string | undefined>) {
  // Strip undefined values before zod parsing.
  const clean: Record<string, string> = {};
  for (const [k, v] of Object.entries(rawInput)) {
    if (v !== undefined && v !== "") clean[k] = v;
  }
  const parsed = searchSchema.safeParse(clean);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.flatten().fieldErrors,
    };
  }
  const p = parsed.data;

  const sort: Record<string, SortOrder> =
    p.sort === "price_asc"
      ? { rent: 1, createdAt: -1 }
      : p.sort === "price_desc"
        ? { rent: -1, createdAt: -1 }
        : { createdAt: -1 };

  await connectMongoose();
  const query = buildQuery(p);
  const [total, listings] = await Promise.all([
    Listing.countDocuments(query),
    Listing.find(query)
      .sort(sort)
      .skip((p.page - 1) * p.perPage)
      .limit(p.perPage)
      .select(
        "title type rent deposit city locality images gender audienceTags durationType status viewCount createdAt"
      )
      .lean(),
  ]);

  return {
    ok: true as const,
    params: p,
    page: p.page,
    perPage: p.perPage,
    total,
    totalPages: Math.max(1, Math.ceil(total / p.perPage)),
    listings: listings.map((l) => ({
      ...l,
      _id: l._id.toString(),
    })),
  };
}

import { NextResponse } from "next/server";
import { Types } from "mongoose";

import { connectMongoose } from "@/lib/mongoose";
import { Listing } from "@/models/Listing";
import { User } from "@/models/User";
import { requireOwner } from "@/lib/auth-helpers";
import { listingSchema } from "@/lib/validators/listing";
import { searchListings } from "@/lib/listings/search";

// ---- Search (public) ----
export async function GET(req: Request) {
  const url = new URL(req.url);
  const raw = Object.fromEntries(url.searchParams.entries());
  const result = await searchListings(raw);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json({
    page: result.page,
    perPage: result.perPage,
    total: result.total,
    totalPages: result.totalPages,
    listings: result.listings,
  });
}

// ---- Create listing (owner-only) ----
export async function POST(req: Request) {
  const ownerCheck = await requireOwner();
  if (!ownerCheck.ok) return ownerCheck.response;

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = listingSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  await connectMongoose();
  void User;
  const listing = await Listing.create({
    ...parsed.data,
    availableFrom: parsed.data.availableFrom
      ? new Date(parsed.data.availableFrom)
      : null,
    owner: new Types.ObjectId(ownerCheck.session.user.id),
  });

  return NextResponse.json({ ok: true, id: listing._id.toString() }, { status: 201 });
}

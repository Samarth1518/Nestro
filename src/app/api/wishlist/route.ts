import { NextResponse } from "next/server";
import { Types } from "mongoose";

import { requireUser } from "@/lib/auth-helpers";
import { connectMongoose } from "@/lib/mongoose";
import { Wishlist } from "@/models/Wishlist";
import { Listing } from "@/models/Listing";
import { User } from "@/models/User";

// List saved listings (with listing data populated)
export async function GET() {
  const userCheck = await requireUser();
  if (!userCheck.ok) return userCheck.response;

  await connectMongoose();
  void User;
  const items = await Wishlist.find({ user: userCheck.session.user.id })
    .sort({ createdAt: -1 })
    .populate({
      path: "listing",
      select:
        "title type rent deposit city locality images gender audienceTags status",
      match: { status: { $ne: "inactive" } },
    })
    .lean();

  return NextResponse.json({
    items: items
      .filter((i) => i.listing) // skip deleted listings
      .map((i) => ({
        _id: i._id.toString(),
        createdAt: i.createdAt,
        listing: {
          ...(i.listing as unknown as Record<string, unknown>),
          _id: (i.listing as unknown as { _id: { toString(): string } })._id.toString(),
        },
      })),
  });
}

// Toggle save/unsave: body { listingId } — returns { saved: true|false }
export async function POST(req: Request) {
  const userCheck = await requireUser();
  if (!userCheck.ok) return userCheck.response;

  let body: { listingId?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body.listingId || !Types.ObjectId.isValid(body.listingId)) {
    return NextResponse.json({ error: "Invalid listingId" }, { status: 400 });
  }

  await connectMongoose();
  const listingExists = await Listing.exists({ _id: body.listingId });
  if (!listingExists) {
    return NextResponse.json({ error: "Listing not found" }, { status: 404 });
  }

  const userId = new Types.ObjectId(userCheck.session.user.id);
  const listingId = new Types.ObjectId(body.listingId);
  const existing = await Wishlist.findOne({ user: userId, listing: listingId });

  if (existing) {
    await existing.deleteOne();
    return NextResponse.json({ saved: false });
  }

  await Wishlist.create({ user: userId, listing: listingId });
  return NextResponse.json({ saved: true });
}

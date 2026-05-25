import { NextResponse } from "next/server";
import { requireOwner } from "@/lib/auth-helpers";
import { connectMongoose } from "@/lib/mongoose";
import { Listing } from "@/models/Listing";

export async function GET() {
  const ownerCheck = await requireOwner();
  if (!ownerCheck.ok) return ownerCheck.response;

  await connectMongoose();
  const listings = await Listing.find({ owner: ownerCheck.session.user.id })
    .sort({ updatedAt: -1 })
    .lean();

  return NextResponse.json({
    listings: listings.map((l) => ({
      ...l,
      _id: l._id.toString(),
      owner: l.owner.toString(),
    })),
  });
}

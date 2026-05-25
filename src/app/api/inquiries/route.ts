import { NextResponse } from "next/server";
import { Types } from "mongoose";

import { requireUser } from "@/lib/auth-helpers";
import { connectMongoose } from "@/lib/mongoose";
import { Inquiry } from "@/models/Inquiry";
import { Listing } from "@/models/Listing";
import { inquirySchema } from "@/lib/validators/inquiry";

export async function POST(req: Request) {
  const userCheck = await requireUser();
  if (!userCheck.ok) return userCheck.response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = inquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  if (!Types.ObjectId.isValid(parsed.data.listingId)) {
    return NextResponse.json({ error: "Invalid listingId" }, { status: 400 });
  }

  await connectMongoose();
  const listing = await Listing.findById(parsed.data.listingId).select("owner status");
  if (!listing) {
    return NextResponse.json({ error: "Listing not found" }, { status: 404 });
  }

  if (listing.owner.toString() === userCheck.session.user.id) {
    return NextResponse.json(
      { error: "You can't inquire on your own listing" },
      { status: 400 }
    );
  }

  const inquiry = await Inquiry.create({
    listing: listing._id,
    owner: listing.owner,
    renter: new Types.ObjectId(userCheck.session.user.id),
    message: parsed.data.message,
    preferredContact: parsed.data.preferredContact,
  });

  return NextResponse.json(
    { ok: true, id: inquiry._id.toString() },
    { status: 201 }
  );
}

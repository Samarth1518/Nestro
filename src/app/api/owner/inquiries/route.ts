import { NextResponse } from "next/server";

import { requireOwner } from "@/lib/auth-helpers";
import { connectMongoose } from "@/lib/mongoose";
import { Inquiry } from "@/models/Inquiry";
import { Listing } from "@/models/Listing";
import { User } from "@/models/User";

export async function GET(req: Request) {
  const ownerCheck = await requireOwner();
  if (!ownerCheck.ok) return ownerCheck.response;

  const url = new URL(req.url);
  const status = url.searchParams.get("status");

  await connectMongoose();
  void Listing;
  void User;

  const filter: Record<string, unknown> = { owner: ownerCheck.session.user.id };
  if (status === "new" || status === "replied" || status === "closed") {
    filter.status = status;
  }

  const inquiries = await Inquiry.find(filter)
    .sort({ createdAt: -1 })
    .populate("listing", "title city locality images")
    .populate("renter", "name email image")
    .lean();

  return NextResponse.json({
    inquiries: inquiries.map((i) => ({
      ...i,
      _id: i._id.toString(),
    })),
  });
}

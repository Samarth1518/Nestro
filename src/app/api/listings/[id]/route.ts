import { NextResponse } from "next/server";
import { Types } from "mongoose";

import { auth } from "@/auth";
import { requireOwner } from "@/lib/auth-helpers";
import { connectMongoose } from "@/lib/mongoose";
import { Listing } from "@/models/Listing";
import { User } from "@/models/User";
import { listingPatchSchema } from "@/lib/validators/listing";
import { deleteCloudinaryAsset } from "@/lib/cloudinary";

function objectIdOr400(id: string) {
  if (!Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  return null;
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const bad = objectIdOr400(id);
  if (bad) return bad;

  await connectMongoose();
  // Ensure User model is registered so populate() works.
  void User;
  const listing = await Listing.findById(id)
    .populate("owner", "name image role ownerVerified phone")
    .lean();
  if (!listing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Increment view count fire-and-forget. Skip self-views.
  const session = await auth();
  const viewerId = session?.user?.id;
  const ownerId =
    typeof listing.owner === "object" && listing.owner && "_id" in listing.owner
      ? (listing.owner as { _id: { toString(): string } })._id.toString()
      : String(listing.owner);
  if (viewerId !== ownerId) {
    Listing.updateOne({ _id: id }, { $inc: { viewCount: 1 } }).catch(() => {});
  }

  return NextResponse.json({ listing });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const bad = objectIdOr400(id);
  if (bad) return bad;

  const ownerCheck = await requireOwner();
  if (!ownerCheck.ok) return ownerCheck.response;

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = listingPatchSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  await connectMongoose();
  const listing = await Listing.findById(id);
  if (!listing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (listing.owner.toString() !== ownerCheck.session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Detect images that were removed so we can clean them up in Cloudinary.
  const removedImages =
    parsed.data.images !== undefined
      ? listing.images.filter(
          (existing) =>
            !parsed.data.images!.some(
              (incoming) => incoming.publicId === existing.publicId
            )
        )
      : [];

  Object.assign(listing, parsed.data);
  if (parsed.data.availableFrom !== undefined) {
    listing.availableFrom = parsed.data.availableFrom
      ? new Date(parsed.data.availableFrom)
      : null;
  }
  await listing.save();

  for (const img of removedImages) {
    void deleteCloudinaryAsset(img.publicId);
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const bad = objectIdOr400(id);
  if (bad) return bad;

  const ownerCheck = await requireOwner();
  if (!ownerCheck.ok) return ownerCheck.response;

  await connectMongoose();
  const listing = await Listing.findById(id);
  if (!listing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (listing.owner.toString() !== ownerCheck.session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const imageIds = listing.images.map((img) => img.publicId);
  await listing.deleteOne();
  for (const publicId of imageIds) {
    void deleteCloudinaryAsset(publicId);
  }
  return NextResponse.json({ ok: true });
}

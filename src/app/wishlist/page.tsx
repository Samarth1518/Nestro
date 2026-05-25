import { redirect } from "next/navigation";
import Link from "next/link";

import { auth } from "@/auth";
import { connectMongoose } from "@/lib/mongoose";
import { Wishlist } from "@/models/Wishlist";
import { Listing } from "@/models/Listing";
import { ListingCard, type ListingCardData } from "@/components/listings/listing-card";
import { SaveButton } from "@/components/listings/save-button";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Your wishlist" };

export default async function WishlistPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/wishlist");

  await connectMongoose();
  void Listing;
  const items = await Wishlist.find({ user: session.user.id })
    .sort({ createdAt: -1 })
    .populate<{ listing: ListingCardData & { status: string } | null }>({
      path: "listing",
      select:
        "title type rent deposit city locality images gender audienceTags status",
      match: { status: { $ne: "inactive" } },
    })
    .lean();

  const valid = items
    .filter((i) => i.listing)
    .map((i) => i.listing as ListingCardData);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6">
        <h1 className="text-3xl font-semibold tracking-tight">Your wishlist</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {valid.length} saved listing{valid.length === 1 ? "" : "s"}
        </p>
      </div>

      {valid.length === 0 ? (
        <div className="rounded-lg border border-dashed p-12 text-center">
          <h2 className="text-lg font-semibold">Nothing saved yet</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Tap the heart on any listing to save it for later.
          </p>
          <Link href="/search" className="mt-6 inline-block">
            <Button>Browse stays</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {valid.map((l) => (
            <ListingCard
              key={l._id.toString()}
              listing={{ ...l, _id: l._id.toString() }}
              rightSlot={
                <SaveButton
                  listingId={l._id.toString()}
                  initiallySaved
                  authed
                  variant="icon"
                />
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

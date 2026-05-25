import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

import { auth } from "@/auth";
import { connectMongoose } from "@/lib/mongoose";
import { Listing, type IListing } from "@/models/Listing";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/utils";
import { STATUS_LABELS, TYPE_LABELS } from "@/lib/listing-labels";

export const metadata = { title: "Owner dashboard" };

export default async function OwnerDashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/owner");
  if (session.user.role !== "owner") {
    redirect("/account?error=owner_only");
  }

  await connectMongoose();
  const listings = (await Listing.find({ owner: session.user.id })
    .sort({ updatedAt: -1 })
    .lean()) as unknown as IListing[];

  const totalViews = listings.reduce((sum, l) => sum + (l.viewCount || 0), 0);
  const activeCount = listings.filter((l) => l.status === "active").length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8 flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Your listings</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {listings.length} listing{listings.length === 1 ? "" : "s"} · {activeCount}{" "}
            active · {totalViews} total views
          </p>
        </div>
        <Link href="/owner/listings/new">
          <Button size="lg">New listing</Button>
        </Link>
      </div>

      {listings.length === 0 ? (
        <div className="rounded-lg border border-dashed p-12 text-center">
          <h2 className="text-lg font-semibold">No listings yet</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Add your first property to start receiving inquiries.
          </p>
          <Link href="/owner/listings/new" className="mt-6 inline-block">
            <Button>Create your first listing</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {listings.map((l) => (
            <OwnerListingRow key={l._id.toString()} listing={l} />
          ))}
        </div>
      )}
    </div>
  );
}

function OwnerListingRow({ listing }: { listing: IListing }) {
  const cover = listing.images[0]?.url;
  return (
    <div className="flex gap-4 rounded-lg border p-3 transition-colors hover:bg-accent/50">
      <div className="relative h-28 w-40 flex-shrink-0 overflow-hidden rounded-md bg-muted">
        {cover ? (
          <Image
            src={cover}
            alt={listing.title}
            fill
            className="object-cover"
            sizes="160px"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
            No photo
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-medium leading-tight">{listing.title}</h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {TYPE_LABELS[listing.type]} · {listing.locality}, {listing.city}
            </p>
          </div>
          <StatusBadge status={listing.status} />
        </div>
        <div className="mt-2 flex items-baseline gap-2 text-sm">
          <span className="font-semibold">{formatINR(listing.rent)}</span>
          <span className="text-muted-foreground">/ month</span>
          <span className="text-xs text-muted-foreground">
            · deposit {formatINR(listing.deposit)}
          </span>
        </div>
        <div className="mt-auto flex items-center justify-between pt-3 text-xs">
          <span className="text-muted-foreground">
            {listing.viewCount} view{listing.viewCount === 1 ? "" : "s"}
          </span>
          <div className="flex gap-2">
            <Link href={`/listings/${listing._id.toString()}`}>
              <Button variant="ghost" size="sm">
                View
              </Button>
            </Link>
            <Link href={`/owner/listings/${listing._id.toString()}/edit`}>
              <Button variant="outline" size="sm">
                Edit
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: IListing["status"] }) {
  const styles =
    status === "active"
      ? "bg-primary/10 text-primary"
      : status === "occupied"
        ? "bg-muted text-muted-foreground"
        : "bg-amber-100 text-amber-800";
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${styles}`}>
      {STATUS_LABELS[status]}
    </span>
  );
}

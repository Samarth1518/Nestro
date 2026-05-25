import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Types } from "mongoose";

import { auth } from "@/auth";
import { connectMongoose } from "@/lib/mongoose";
import { Listing, type IListing } from "@/models/Listing";
import { User } from "@/models/User";
import { Wishlist } from "@/models/Wishlist";
import { Button } from "@/components/ui/button";
import { SaveButton } from "@/components/listings/save-button";
import { InquiryButton } from "@/components/listings/inquiry-button";
import { formatINR } from "@/lib/utils";
import {
  AUDIENCE_LABELS,
  DURATION_LABELS,
  FACILITY_LABELS,
  GENDER_LABELS,
  RULE_LABELS,
  TYPE_LABELS,
} from "@/lib/listing-labels";

type PopulatedListing = Omit<IListing, "owner"> & {
  owner: {
    _id: Types.ObjectId;
    name: string | null;
    image: string | null;
    role: string;
    ownerVerified: boolean;
    phone: string | null;
  } | null;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!Types.ObjectId.isValid(id)) return { title: "Listing not found" };
  await connectMongoose();
  const listing = (await Listing.findById(id).select("title city locality").lean()) as
    | { title: string; city: string; locality: string }
    | null;
  if (!listing) return { title: "Listing not found" };
  return {
    title: `${listing.title} · ${listing.locality}, ${listing.city}`,
  };
}

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!Types.ObjectId.isValid(id)) notFound();

  await connectMongoose();
  void User;
  const listing = (await Listing.findById(id)
    .populate("owner", "name image role ownerVerified phone")
    .lean()) as PopulatedListing | null;
  if (!listing) notFound();

  const session = await auth();
  const viewerId = session?.user?.id;
  const ownerId = listing.owner?._id.toString();
  if (viewerId !== ownerId) {
    Listing.updateOne({ _id: id }, { $inc: { viewCount: 1 } }).catch(() => {});
  }

  const isOwner = viewerId === ownerId;
  const initiallySaved = viewerId
    ? !!(await Wishlist.exists({ user: viewerId, listing: id }))
    : false;

  const cover = listing.images[0];
  const rest = listing.images.slice(1, 5);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-3xl font-semibold tracking-tight">{listing.title}</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {TYPE_LABELS[listing.type]} · {listing.locality}, {listing.city}
      </p>

      {/* Gallery */}
      <div className="mt-6 grid gap-2 sm:grid-cols-4 sm:grid-rows-2">
        {cover && (
          <div className="relative aspect-[4/3] overflow-hidden rounded-lg sm:col-span-2 sm:row-span-2 sm:aspect-auto">
            <Image src={cover.url} alt={listing.title} fill className="object-cover" priority />
          </div>
        )}
        {rest.map((img) => (
          <div key={img.publicId} className="relative aspect-[4/3] overflow-hidden rounded-lg">
            <Image src={img.url} alt="" fill className="object-cover" />
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-10 md:grid-cols-[1fr_320px]">
        <div className="space-y-8">
          <section>
            <h2 className="text-lg font-semibold">About this stay</h2>
            <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">
              {listing.description}
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold">Details</h2>
            <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
              <Row label="Type" value={TYPE_LABELS[listing.type]} />
              <Row label="Gender" value={GENDER_LABELS[listing.gender]} />
              <Row label="Duration" value={DURATION_LABELS[listing.durationType]} />
              {listing.minStayDays && (
                <Row label="Min stay" value={`${listing.minStayDays} days`} />
              )}
              {listing.maxStayDays && (
                <Row label="Max stay" value={`${listing.maxStayDays} days`} />
              )}
              {listing.availableFrom && (
                <Row
                  label="Available from"
                  value={new Date(listing.availableFrom).toLocaleDateString()}
                />
              )}
              {listing.audienceTags.length > 0 && (
                <Row
                  label="Best for"
                  value={listing.audienceTags.map((t) => AUDIENCE_LABELS[t]).join(", ")}
                />
              )}
            </dl>
          </section>

          {listing.facilities.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold">Facilities</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {listing.facilities.map((f) => (
                  <span
                    key={f}
                    className="rounded-full border px-3 py-1 text-xs"
                  >
                    {FACILITY_LABELS[f]}
                  </span>
                ))}
              </div>
            </section>
          )}

          {listing.rules.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold">House rules</h2>
              <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
                {listing.rules.map((r) => (
                  <li key={r}>· {RULE_LABELS[r]}</li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* Sidebar */}
        <aside className="self-start rounded-lg border p-5 shadow-sm md:sticky md:top-24">
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-semibold">{formatINR(listing.rent)}</span>
            <span className="text-sm text-muted-foreground">/ month</span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Refundable deposit {formatINR(listing.deposit)}
          </p>

          <div className="mt-4 space-y-2">
            {isOwner ? (
              <Link href={`/owner/listings/${id}/edit`}>
                <Button variant="outline" className="w-full">
                  Edit this listing
                </Button>
              </Link>
            ) : (
              <>
                <InquiryButton
                  listingId={id}
                  authed={!!viewerId}
                  listingTitle={listing.title}
                />
                <SaveButton
                  listingId={id}
                  initiallySaved={initiallySaved}
                  authed={!!viewerId}
                  className="w-full"
                />
              </>
            )}
          </div>

          {listing.owner && (
            <div className="mt-5 border-t pt-4">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Hosted by
              </p>
              <div className="mt-2 flex items-center gap-3">
                {listing.owner.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={listing.owner.image}
                    alt=""
                    className="h-10 w-10 rounded-full"
                  />
                ) : (
                  <div className="h-10 w-10 rounded-full bg-primary/10" />
                )}
                <div className="text-sm">
                  <p className="font-medium">{listing.owner.name || "Owner"}</p>
                  {listing.owner.ownerVerified && (
                    <span className="text-xs text-primary">✓ Verified owner</span>
                  )}
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </>
  );
}

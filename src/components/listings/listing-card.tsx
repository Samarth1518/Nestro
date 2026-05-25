import Link from "next/link";
import Image from "next/image";
import { MapPin, Users } from "lucide-react";
import { formatINR, cn } from "@/lib/utils";
import { GENDER_LABELS, TYPE_LABELS } from "@/lib/listing-labels";
import type { Gender, ListingType } from "@/lib/listing-enums";

export interface ListingCardData {
  _id: string;
  title: string;
  type: ListingType;
  rent: number;
  city: string;
  locality: string;
  gender: Gender;
  images: { url: string; publicId: string }[];
}

export function ListingCard({
  listing,
  rightSlot,
  className,
}: {
  listing: ListingCardData;
  rightSlot?: React.ReactNode;
  className?: string;
}) {
  const cover = listing.images[0]?.url;

  return (
    <Link
      href={`/listings/${listing._id}`}
      className={cn(
        "group block overflow-hidden rounded-lg border bg-card transition-shadow hover:shadow-md",
        className
      )}
    >
      <div className="relative aspect-[4/3] bg-muted">
        {cover ? (
          <Image
            src={cover}
            alt={listing.title}
            fill
            className="object-cover transition-transform group-hover:scale-[1.02]"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
            No photo
          </div>
        )}
        <div className="absolute left-3 top-3 rounded-full bg-background/95 px-2 py-0.5 text-xs font-medium shadow-sm">
          {TYPE_LABELS[listing.type]}
        </div>
        {rightSlot && (
          <div className="absolute right-3 top-3">{rightSlot}</div>
        )}
      </div>
      <div className="p-3">
        <h3 className="line-clamp-1 font-medium">{listing.title}</h3>
        <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="h-3 w-3" />
          {listing.locality}, {listing.city}
        </p>
        <div className="mt-3 flex items-baseline justify-between">
          <div>
            <span className="text-lg font-semibold">{formatINR(listing.rent)}</span>
            <span className="text-xs text-muted-foreground"> / month</span>
          </div>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Users className="h-3 w-3" />
            {GENDER_LABELS[listing.gender]}
          </span>
        </div>
      </div>
    </Link>
  );
}

import { redirect, notFound } from "next/navigation";
import { auth } from "@/auth";
import { connectMongoose } from "@/lib/mongoose";
import { Listing, type IListing } from "@/models/Listing";
import { ListingForm } from "@/components/owner/listing-form";
import { Types } from "mongoose";
import { DeleteListingButton } from "@/components/owner/delete-listing-button";

export const metadata = { title: "Edit listing" };

export default async function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) redirect(`/login?callbackUrl=/owner/listings/${id}/edit`);
  if (session.user.role !== "owner") redirect("/account?error=owner_only");
  if (!Types.ObjectId.isValid(id)) notFound();

  await connectMongoose();
  const listing = (await Listing.findById(id).lean()) as unknown as IListing | null;
  if (!listing) notFound();
  if (listing.owner.toString() !== session.user.id) redirect("/owner");

  const initial = {
    id,
    title: listing.title,
    description: listing.description,
    type: listing.type,
    rent: listing.rent,
    deposit: listing.deposit,
    city: listing.city,
    locality: listing.locality,
    address: listing.address,
    gender: listing.gender,
    audienceTags: listing.audienceTags,
    durationType: listing.durationType,
    minStayDays: listing.minStayDays ?? null,
    maxStayDays: listing.maxStayDays ?? null,
    availableFrom: listing.availableFrom
      ? listing.availableFrom.toISOString().slice(0, 10)
      : "",
    status: listing.status,
    images: listing.images,
    facilities: listing.facilities,
    rules: listing.rules,
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-8 flex items-start justify-between gap-6">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Edit listing</h1>
          <p className="mt-1 text-sm text-muted-foreground">{listing.title}</p>
        </div>
        <DeleteListingButton id={id} />
      </div>
      <ListingForm mode="edit" initial={initial} />
    </div>
  );
}

import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { ListingForm } from "@/components/owner/listing-form";

export const metadata = { title: "New listing" };

export default async function NewListingPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/owner/listings/new");
  if (session.user.role !== "owner") {
    redirect("/account?error=owner_only");
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">New listing</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Add details, photos, pricing and rules. You can edit anytime.
        </p>
      </div>
      <ListingForm mode="create" />
    </div>
  );
}

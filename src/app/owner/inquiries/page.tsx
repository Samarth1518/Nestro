import { redirect } from "next/navigation";
import Link from "next/link";

import { auth } from "@/auth";
import { connectMongoose } from "@/lib/mongoose";
import { Inquiry, type IInquiry } from "@/models/Inquiry";
import { Listing } from "@/models/Listing";
import { User } from "@/models/User";
import { Button } from "@/components/ui/button";
import { InquiryStatusActions } from "@/components/owner/inquiry-status-actions";

export const metadata = { title: "Inquiries" };

type InquiryRow = Omit<IInquiry, "listing" | "renter"> & {
  listing: { _id: string; title: string; city: string; locality: string } | null;
  renter: { _id: string; name: string | null; email: string; image: string | null } | null;
};

export default async function OwnerInquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/owner/inquiries");
  if (session.user.role !== "owner") redirect("/account?error=owner_only");

  const sp = await searchParams;
  const status = (sp.status === "new" || sp.status === "replied" || sp.status === "closed")
    ? sp.status
    : null;

  await connectMongoose();
  void Listing;
  void User;

  const filter: Record<string, unknown> = { owner: session.user.id };
  if (status) filter.status = status;

  const inquiries = (await Inquiry.find(filter)
    .sort({ createdAt: -1 })
    .populate("listing", "title city locality")
    .populate("renter", "name email image")
    .lean()) as unknown as InquiryRow[];

  const counts = {
    all: await Inquiry.countDocuments({ owner: session.user.id }),
    new: await Inquiry.countDocuments({ owner: session.user.id, status: "new" }),
    replied: await Inquiry.countDocuments({ owner: session.user.id, status: "replied" }),
    closed: await Inquiry.countDocuments({ owner: session.user.id, status: "closed" }),
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Inquiries</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {counts.all} total · {counts.new} new
          </p>
        </div>
        <Link href="/owner">
          <Button variant="ghost" size="sm">
            ← Back to dashboard
          </Button>
        </Link>
      </div>

      <div className="mb-4 flex flex-wrap gap-2 border-b pb-2">
        <Tab href="/owner/inquiries" label="All" count={counts.all} active={!status} />
        <Tab href="/owner/inquiries?status=new" label="New" count={counts.new} active={status === "new"} />
        <Tab href="/owner/inquiries?status=replied" label="Replied" count={counts.replied} active={status === "replied"} />
        <Tab href="/owner/inquiries?status=closed" label="Closed" count={counts.closed} active={status === "closed"} />
      </div>

      {inquiries.length === 0 ? (
        <div className="rounded-lg border border-dashed p-12 text-center">
          <h2 className="text-lg font-semibold">No inquiries yet</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            When renters reach out, you'll see their messages here.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {inquiries.map((q) => (
            <InquiryCard key={q._id.toString()} inquiry={q} />
          ))}
        </ul>
      )}
    </div>
  );
}

function Tab({
  href,
  label,
  count,
  active,
}: {
  href: string;
  label: string;
  count: number;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
        active
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover:bg-accent"
      }`}
    >
      {label}{" "}
      <span className={active ? "opacity-80" : "opacity-60"}>· {count}</span>
    </Link>
  );
}

function InquiryCard({ inquiry }: { inquiry: InquiryRow }) {
  const colors = {
    new: "bg-primary/10 text-primary",
    replied: "bg-amber-100 text-amber-800",
    closed: "bg-muted text-muted-foreground",
  } as const;
  return (
    <li className="rounded-lg border p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium">
            {inquiry.renter?.name || "Anonymous renter"}{" "}
            <span className="text-muted-foreground">
              · {inquiry.renter?.email}
            </span>
          </p>
          {inquiry.listing && (
            <Link
              href={`/listings/${inquiry.listing._id}`}
              className="mt-0.5 inline-block text-xs text-muted-foreground hover:underline"
            >
              re: {inquiry.listing.title} · {inquiry.listing.locality}, {inquiry.listing.city}
            </Link>
          )}
        </div>
        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${colors[inquiry.status]}`}>
          {inquiry.status}
        </span>
      </div>
      <p className="mt-3 whitespace-pre-line text-sm">{inquiry.message}</p>
      <div className="mt-3 flex items-center justify-between gap-3 text-xs text-muted-foreground">
        <span>
          Prefers {inquiry.preferredContact} · {new Date(inquiry.createdAt).toLocaleString()}
        </span>
        <InquiryStatusActions id={inquiry._id.toString()} status={inquiry.status} />
      </div>
    </li>
  );
}

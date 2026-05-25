import { connectMongoose } from "@/lib/mongoose";
import { Listing, type IListing } from "@/models/Listing";
import { Wishlist } from "@/models/Wishlist";
import { Inquiry, type IInquiry } from "@/models/Inquiry";
import { User } from "@/models/User";

type CardListing = {
  _id: string;
  title: string;
  type: IListing["type"];
  rent: number;
  city: string;
  locality: string;
  gender: IListing["gender"];
  images: { url: string; publicId: string }[];
};

type MyInquiry = {
  _id: string;
  message: string;
  status: IInquiry["status"];
  createdAt: Date;
  listing: {
    _id: string;
    title: string;
    city: string;
    locality: string;
    images: { url: string; publicId: string }[];
  } | null;
};

export async function getRenterDashboardData(userId: string) {
  await connectMongoose();
  void User;
  void Listing;

  // Saved listings (wishlist)
  const saved = await Wishlist.find({ user: userId })
    .sort({ createdAt: -1 })
    .populate({
      path: "listing",
      select: "title type rent city locality images gender status",
      match: { status: { $ne: "inactive" } },
    })
    .lean();

  const savedListings: CardListing[] = saved
    .filter((s) => s.listing)
    .map((s) => {
      const l = s.listing as unknown as CardListing & { _id: { toString(): string } };
      return {
        _id: l._id.toString(),
        title: l.title,
        type: l.type,
        rent: l.rent,
        city: l.city,
        locality: l.locality,
        gender: l.gender,
        images: l.images.map((i) => ({ url: i.url, publicId: i.publicId })),
      };
    });

  // Recommended: latest 6 active listings, excluding ones already saved
  const savedIds = savedListings.map((l) => l._id);
  const recommended = (await Listing.find({
    status: "active",
    _id: { $nin: savedIds },
  })
    .sort({ createdAt: -1 })
    .limit(6)
    .select("title type rent city locality images gender")
    .lean()) as unknown as IListing[];

  // My inquiries
  const myInquiries = (await Inquiry.find({ renter: userId })
    .sort({ createdAt: -1 })
    .limit(5)
    .populate("listing", "title city locality images")
    .lean()) as unknown as MyInquiry[];

  const inquiryCounts = await Inquiry.aggregate<{ _id: string; count: number }>([
    { $match: { renter: userId } },
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]).catch(() => []);

  const inquiryStatusCounts = {
    new: 0,
    replied: 0,
    closed: 0,
  };
  for (const r of inquiryCounts) {
    if (r._id === "new") inquiryStatusCounts.new = r.count;
    else if (r._id === "replied") inquiryStatusCounts.replied = r.count;
    else if (r._id === "closed") inquiryStatusCounts.closed = r.count;
  }

  return {
    savedListings,
    recommended: recommended.map((l) => ({
      _id: l._id.toString(),
      title: l.title,
      type: l.type,
      rent: l.rent,
      city: l.city,
      locality: l.locality,
      gender: l.gender,
      images: l.images.map((i) => ({ url: i.url, publicId: i.publicId })),
    })),
    myInquiries: myInquiries.map((i) => ({
      _id: i._id.toString(),
      message: i.message,
      status: i.status,
      createdAt: i.createdAt,
      listing: i.listing
        ? {
            _id: i.listing._id.toString(),
            title: i.listing.title,
            city: i.listing.city,
            locality: i.listing.locality,
            cover: i.listing.images[0]?.url ?? null,
          }
        : null,
    })),
    counts: {
      saved: savedListings.length,
      inquiries: inquiryStatusCounts,
    },
  };
}

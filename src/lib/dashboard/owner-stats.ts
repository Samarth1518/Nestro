import { connectMongoose } from "@/lib/mongoose";
import { Listing } from "@/models/Listing";
import { Inquiry, type IInquiry } from "@/models/Inquiry";
import { User } from "@/models/User";

type SerializableListing = {
  _id: string;
  title: string;
  type: string;
  rent: number;
  city: string;
  locality: string;
  status: string;
  viewCount: number;
  inquiryCount: number;
  images: { url: string; publicId: string }[];
};

type InquiryRow = {
  _id: string;
  message: string;
  status: IInquiry["status"];
  preferredContact: IInquiry["preferredContact"];
  createdAt: Date;
  listing: { _id: string; title: string; city: string; locality: string } | null;
  renter: { _id: string; name: string | null; email: string; image: string | null } | null;
};

export async function getOwnerDashboardData(ownerId: string) {
  await connectMongoose();
  void User;

  const listings = await Listing.find({ owner: ownerId })
    .sort({ updatedAt: -1 })
    .select("title type rent city locality status viewCount images")
    .lean();

  const listingIds = listings.map((l) => l._id);

  // Inquiry counts per listing (single grouped query)
  const inquiryAgg = await Inquiry.aggregate<{ _id: { listing: string }; count: number }>([
    { $match: { owner: { $eq: ownerId === String(ownerId) ? ownerId : ownerId }, listing: { $in: listingIds } } },
    { $group: { _id: { listing: "$listing" }, count: { $sum: 1 } } },
  ]);
  const inquiryByListing = new Map<string, number>();
  for (const a of inquiryAgg) {
    inquiryByListing.set(a._id.listing.toString(), a.count);
  }

  const totalListings = listings.length;
  const activeListings = listings.filter((l) => l.status === "active").length;
  const totalViews = listings.reduce((s, l) => s + (l.viewCount || 0), 0);

  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const newInquiriesThisWeek = await Inquiry.countDocuments({
    owner: ownerId,
    createdAt: { $gte: oneWeekAgo },
  });
  const totalInquiries = await Inquiry.countDocuments({ owner: ownerId });

  // Recent inquiries
  const recentInquiries = (await Inquiry.find({ owner: ownerId })
    .sort({ createdAt: -1 })
    .limit(5)
    .populate("listing", "title city locality")
    .populate("renter", "name email image")
    .lean()) as unknown as InquiryRow[];

  // Top listings by views
  const topByViews = [...listings]
    .sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0))
    .slice(0, 5)
    .map((l) => ({
      _id: l._id.toString(),
      title: l.title,
      views: l.viewCount || 0,
      inquiries: inquiryByListing.get(l._id.toString()) || 0,
    }));

  const occupancy = {
    active: activeListings,
    occupied: listings.filter((l) => l.status === "occupied").length,
    inactive: listings.filter((l) => l.status === "inactive").length,
  };

  const listingsSerialized: SerializableListing[] = listings.map((l) => ({
    _id: l._id.toString(),
    title: l.title,
    type: l.type,
    rent: l.rent,
    city: l.city,
    locality: l.locality,
    status: l.status,
    viewCount: l.viewCount || 0,
    inquiryCount: inquiryByListing.get(l._id.toString()) || 0,
    images: l.images.map((i) => ({ url: i.url, publicId: i.publicId })),
  }));

  return {
    stats: { totalListings, activeListings, totalViews, newInquiriesThisWeek, totalInquiries },
    listings: listingsSerialized,
    recentInquiries: recentInquiries.map((i) => ({
      _id: i._id.toString(),
      message: i.message,
      status: i.status,
      preferredContact: i.preferredContact,
      createdAt: i.createdAt,
      listing: i.listing
        ? {
            _id: i.listing._id.toString(),
            title: i.listing.title,
            city: i.listing.city,
            locality: i.listing.locality,
          }
        : null,
      renter: i.renter,
    })),
    topByViews,
    occupancy,
  };
}

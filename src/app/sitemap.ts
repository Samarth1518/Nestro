import type { MetadataRoute } from "next";

import { connectMongoose } from "@/lib/mongoose";
import { Listing } from "@/models/Listing";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticUrls: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/search`, changeFrequency: "hourly", priority: 0.9 },
    { url: `${SITE_URL}/login`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/signup`, changeFrequency: "yearly", priority: 0.5 },
  ];

  try {
    await connectMongoose();
    const listings = await Listing.find({ status: "active" })
      .select("_id updatedAt")
      .lean();
    const listingUrls: MetadataRoute.Sitemap = listings.map((l) => ({
      url: `${SITE_URL}/listings/${l._id.toString()}`,
      lastModified: l.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));
    return [...staticUrls, ...listingUrls];
  } catch (err) {
    console.error("[sitemap] failed:", err);
    return staticUrls;
  }
}

import { z } from "zod";
import {
  AUDIENCE_TAGS,
  DURATION_TYPES,
  FACILITIES,
  GENDERS,
  LISTING_STATUSES,
  LISTING_TYPES,
  RULES,
} from "@/lib/listing-enums";

export const listingImageSchema = z.object({
  url: z.string().url(),
  publicId: z.string().min(1),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
});

// Plain schema — strings stay strings, no transforms. Keeps input == output
// type so RHF stays happy. The route handler converts `availableFrom` to Date.
export const listingSchema = z.object({
  title: z.string().min(4).max(120),
  description: z.string().min(20).max(4000),
  type: z.enum(LISTING_TYPES),
  rent: z.number().int().min(0).max(10_000_000),
  deposit: z.number().int().min(0).max(10_000_000),
  city: z.string().min(2).max(80),
  locality: z.string().min(2).max(120),
  address: z.string().min(4).max(300),
  gender: z.enum(GENDERS),
  audienceTags: z.array(z.enum(AUDIENCE_TAGS)),
  durationType: z.enum(DURATION_TYPES),
  minStayDays: z.number().int().min(1).max(3650).nullable(),
  maxStayDays: z.number().int().min(1).max(3650).nullable(),
  // YYYY-MM-DD or empty string. Converted to Date in the route handler.
  availableFrom: z.string(),
  status: z.enum(LISTING_STATUSES),
  images: z.array(listingImageSchema).min(1, "Add at least one image").max(20),
  facilities: z.array(z.enum(FACILITIES)),
  rules: z.array(z.enum(RULES)),
});

export type ListingInput = z.infer<typeof listingSchema>;

export const listingPatchSchema = listingSchema.partial();
export type ListingPatchInput = z.infer<typeof listingPatchSchema>;

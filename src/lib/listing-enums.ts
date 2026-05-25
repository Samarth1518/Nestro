// Client-safe enum constants for listings. No Mongoose imports — safe to
// import from "use client" components.

export const LISTING_TYPES = [
  "pg",
  "shared_room",
  "private_room",
  "apartment",
  "temporary_stay",
] as const;
export type ListingType = (typeof LISTING_TYPES)[number];

export const FACILITIES = [
  "wifi",
  "ac",
  "food",
  "furnished",
  "parking",
  "laundry",
  "attached_bathroom",
  "power_backup",
  "water_24x7",
] as const;
export type Facility = (typeof FACILITIES)[number];

export const RULES = [
  "non_smoker",
  "vegetarian_only",
  "no_pets",
  "quiet_hours",
] as const;
export type Rule = (typeof RULES)[number];

export const AUDIENCE_TAGS = [
  "student",
  "intern",
  "bachelor",
  "professional",
] as const;
export type AudienceTag = (typeof AUDIENCE_TAGS)[number];

export const GENDERS = ["boys", "girls", "unisex"] as const;
export type Gender = (typeof GENDERS)[number];

export const DURATION_TYPES = ["short", "long", "flexible"] as const;
export type DurationType = (typeof DURATION_TYPES)[number];

export const LISTING_STATUSES = ["active", "inactive", "occupied"] as const;
export type ListingStatus = (typeof LISTING_STATUSES)[number];

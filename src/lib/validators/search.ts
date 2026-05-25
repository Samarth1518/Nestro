import { z } from "zod";
import {
  AUDIENCE_TAGS,
  DURATION_TYPES,
  FACILITIES,
  GENDERS,
  LISTING_TYPES,
} from "@/lib/listing-enums";

// Comma-separated array out of a query-string param.
const csv = <T extends readonly [string, ...string[]]>(values: T) =>
  z
    .string()
    .optional()
    .transform((s) =>
      s
        ? s.split(",").map((v) => v.trim()).filter((v): v is T[number] =>
            (values as readonly string[]).includes(v)
          )
        : []
    );

export const SORT_OPTIONS = ["recent", "price_asc", "price_desc"] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];

export const searchSchema = z.object({
  q: z.string().trim().max(120).optional(),
  city: z.string().trim().max(80).optional(),
  locality: z.string().trim().max(120).optional(),
  type: csv(LISTING_TYPES),
  gender: csv(GENDERS),
  durationType: csv(DURATION_TYPES),
  audienceTags: csv(AUDIENCE_TAGS),
  facilities: csv(FACILITIES),
  rentMin: z.coerce.number().int().min(0).optional(),
  rentMax: z.coerce.number().int().min(0).optional(),
  sort: z.enum(SORT_OPTIONS).default("recent"),
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(48).default(12),
});

export type SearchParams = z.infer<typeof searchSchema>;

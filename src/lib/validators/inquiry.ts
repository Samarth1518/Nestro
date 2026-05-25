import { z } from "zod";

export const inquirySchema = z.object({
  listingId: z.string().min(1),
  message: z.string().trim().min(10, "Tell the owner what you're looking for").max(2000),
  preferredContact: z.enum(["phone", "email"]).default("email"),
});
export type InquiryInput = z.infer<typeof inquirySchema>;

export const inquiryPatchSchema = z.object({
  status: z.enum(["new", "replied", "closed"]),
});

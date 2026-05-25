import mongoose, { type Model, Schema } from "mongoose";

export type InquiryStatus = "new" | "replied" | "closed";
export type PreferredContact = "phone" | "email";

export interface IInquiry {
  _id: mongoose.Types.ObjectId;
  listing: mongoose.Types.ObjectId;
  owner: mongoose.Types.ObjectId;
  renter: mongoose.Types.ObjectId;
  message: string;
  preferredContact: PreferredContact;
  status: InquiryStatus;
  createdAt: Date;
  updatedAt: Date;
}

const InquirySchema = new Schema<IInquiry>(
  {
    listing: { type: Schema.Types.ObjectId, ref: "Listing", required: true, index: true },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    renter: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    message: { type: String, required: true, maxlength: 2000 },
    preferredContact: { type: String, enum: ["phone", "email"], default: "email" },
    status: { type: String, enum: ["new", "replied", "closed"], default: "new", index: true },
  },
  { timestamps: true, collection: "inquiries" }
);

InquirySchema.index({ owner: 1, status: 1, createdAt: -1 });

export const Inquiry: Model<IInquiry> =
  (mongoose.models.Inquiry as Model<IInquiry>) ??
  mongoose.model<IInquiry>("Inquiry", InquirySchema);

import mongoose, { type Model, Schema } from "mongoose";

export {
  LISTING_TYPES,
  FACILITIES,
  RULES,
  AUDIENCE_TAGS,
  GENDERS,
  DURATION_TYPES,
  LISTING_STATUSES,
} from "@/lib/listing-enums";

export type {
  ListingType,
  Facility,
  Rule,
  AudienceTag,
  Gender,
  DurationType,
  ListingStatus,
} from "@/lib/listing-enums";

import {
  AUDIENCE_TAGS,
  DURATION_TYPES,
  FACILITIES,
  GENDERS,
  LISTING_STATUSES,
  LISTING_TYPES,
  RULES,
  type AudienceTag,
  type DurationType,
  type Facility,
  type Gender,
  type ListingStatus,
  type ListingType,
  type Rule,
} from "@/lib/listing-enums";

export interface IListingImage {
  url: string;
  publicId: string;
  width?: number;
  height?: number;
}

export interface IListing {
  _id: mongoose.Types.ObjectId;
  owner: mongoose.Types.ObjectId;
  title: string;
  description: string;
  type: ListingType;
  rent: number;
  deposit: number;
  city: string;
  locality: string;
  address: string;
  coords: { lat: number; lng: number } | null;
  gender: Gender;
  audienceTags: AudienceTag[];
  durationType: DurationType;
  minStayDays: number | null;
  maxStayDays: number | null;
  availableFrom: Date | null;
  status: ListingStatus;
  images: IListingImage[];
  facilities: Facility[];
  rules: Rule[];
  viewCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const ListingImageSchema = new Schema<IListingImage>(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    width: Number,
    height: Number,
  },
  { _id: false }
);

const ListingSchema = new Schema<IListing>(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, maxlength: 4000 },
    type: { type: String, enum: LISTING_TYPES, required: true, index: true },
    rent: { type: Number, required: true, min: 0 },
    deposit: { type: Number, required: true, min: 0 },
    city: { type: String, required: true, trim: true, index: true },
    locality: { type: String, required: true, trim: true },
    address: { type: String, required: true },
    coords: {
      type: { lat: Number, lng: Number },
      default: null,
    },
    gender: { type: String, enum: GENDERS, required: true },
    audienceTags: { type: [String], enum: AUDIENCE_TAGS, default: [] },
    durationType: { type: String, enum: DURATION_TYPES, required: true },
    minStayDays: { type: Number, default: null },
    maxStayDays: { type: Number, default: null },
    availableFrom: { type: Date, default: null },
    status: {
      type: String,
      enum: LISTING_STATUSES,
      default: "active",
      index: true,
    },
    images: { type: [ListingImageSchema], default: [] },
    facilities: { type: [String], enum: FACILITIES, default: [] },
    rules: { type: [String], enum: RULES, default: [] },
    viewCount: { type: Number, default: 0 },
  },
  { timestamps: true, collection: "listings" }
);

ListingSchema.index({ city: 1, status: 1 });
ListingSchema.index({ type: 1, rent: 1 });
ListingSchema.index({ audienceTags: 1 });
ListingSchema.index({ title: "text", description: "text", locality: "text" });

export const Listing: Model<IListing> =
  (mongoose.models.Listing as Model<IListing>) ??
  mongoose.model<IListing>("Listing", ListingSchema);

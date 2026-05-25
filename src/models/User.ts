import mongoose, { type Model, Schema } from "mongoose";

export type UserRole = "renter" | "owner" | "admin";

export interface IUser {
  _id: mongoose.Types.ObjectId;
  email: string;
  emailVerified: Date | null;
  name: string | null;
  image: string | null;
  passwordHash: string | null;
  role: UserRole;
  phone: string | null;
  phoneVerified: boolean;
  city: string | null;
  occupation: string | null;
  budgetMin: number | null;
  budgetMax: number | null;
  preferredDuration: "short" | "long" | "flexible" | null;
  lifestyleTags: string[];
  ownerVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    emailVerified: { type: Date, default: null },
    name: { type: String, default: null },
    image: { type: String, default: null },
    passwordHash: { type: String, default: null },
    role: { type: String, enum: ["renter", "owner", "admin"], required: true },
    phone: { type: String, default: null },
    phoneVerified: { type: Boolean, default: false },
    city: { type: String, default: null },
    occupation: { type: String, default: null },
    budgetMin: { type: Number, default: null },
    budgetMax: { type: Number, default: null },
    preferredDuration: {
      type: String,
      enum: ["short", "long", "flexible", null],
      default: null,
    },
    lifestyleTags: { type: [String], default: [] },
    ownerVerified: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    collection: "users",
  }
);

export const User: Model<IUser> =
  (mongoose.models.User as Model<IUser>) ?? mongoose.model<IUser>("User", UserSchema);

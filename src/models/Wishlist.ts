import mongoose, { type Model, Schema } from "mongoose";

export interface IWishlist {
  _id: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  listing: mongoose.Types.ObjectId;
  createdAt: Date;
}

const WishlistSchema = new Schema<IWishlist>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    listing: { type: Schema.Types.ObjectId, ref: "Listing", required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false }, collection: "wishlists" }
);

WishlistSchema.index({ user: 1, listing: 1 }, { unique: true });
WishlistSchema.index({ user: 1, createdAt: -1 });

export const Wishlist: Model<IWishlist> =
  (mongoose.models.Wishlist as Model<IWishlist>) ??
  mongoose.model<IWishlist>("Wishlist", WishlistSchema);

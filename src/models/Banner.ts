import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface BannerDocument extends Document {
  title: string;
  description?: string;
  imageUrl: string;
  mobileImageUrl?: string;
  linkUrl?: string;
  position:
    | "hero"
    | "homepage_middle"
    | "homepage_bottom"
    | "category_sidebar"
    | "popup";
  isActive: boolean;
  startAt?: Date;
  endAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const BannerSchema = new Schema<BannerDocument>(
  {
    title: { type: String, required: true },
    description: { type: String },
    imageUrl: { type: String, required: true },
    mobileImageUrl: { type: String },
    linkUrl: { type: String },
    position: {
      type: String,
      enum: [
        "hero",
        "homepage_middle",
        "homepage_bottom",
        "category_sidebar",
        "popup",
      ],
      default: "hero",
    },
    isActive: { type: Boolean, default: true },
    startAt: { type: Date },
    endAt: { type: Date },
  },
  { timestamps: true },
);

BannerSchema.index({ position: 1, isActive: 1 });
BannerSchema.index({ startAt: 1, endAt: 1 });

export const Banner: Model<BannerDocument> =
  mongoose.models.Banner ||
  mongoose.model<BannerDocument>("Banner", BannerSchema);




import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface FlashSaleDocument extends Document {
  title: string;
  description?: string;
  products: {
    product: mongoose.Types.ObjectId;
    flashPrice: number;
    stock?: number;
  }[];
  startsAt: Date;
  endsAt: Date;
  isActive: boolean;
  bannerImage?: string;
  createdAt: Date;
  updatedAt: Date;
}

const FlashSaleProductSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    flashPrice: { type: Number, required: true },
    stock: { type: Number },
  },
  { _id: false },
);

const FlashSaleSchema = new Schema<FlashSaleDocument>(
  {
    title: { type: String, required: true },
    description: { type: String },
    products: { type: [FlashSaleProductSchema], required: true },
    startsAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
    bannerImage: { type: String },
  },
  { timestamps: true },
);

FlashSaleSchema.index({ startsAt: 1, endsAt: 1 });
FlashSaleSchema.index({ isActive: 1 });

export const FlashSale: Model<FlashSaleDocument> =
  mongoose.models.FlashSale ||
  mongoose.model<FlashSaleDocument>("FlashSale", FlashSaleSchema);




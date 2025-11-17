import mongoose, { Schema, type Document, type Model } from "mongoose";

export type DiscountType = "percentage" | "fixed_amount" | "free_shipping";

export interface CouponDocument extends Document {
  code: string;
  description?: string;
  discountType: DiscountType;
  discountValue: number;
  minimumOrderValue?: number;
  maximumDiscountValue?: number;
  usageLimit?: number;
  usedCount: number;
  startAt?: Date;
  endAt?: Date;
  applicableCategories: mongoose.Types.ObjectId[];
  applicableProducts: mongoose.Types.ObjectId[];
  applicableUserIds: mongoose.Types.ObjectId[];
  applicableUserRoles: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CouponSchema = new Schema<CouponDocument>(
  {
    code: { type: String, required: true, unique: true, uppercase: true },
    description: { type: String },
    discountType: {
      type: String,
      enum: ["percentage", "fixed_amount", "free_shipping"],
      required: true,
    },
    discountValue: { type: Number, required: true },
    minimumOrderValue: { type: Number },
    maximumDiscountValue: { type: Number },
    usageLimit: { type: Number },
    usedCount: { type: Number, default: 0 },
    startAt: { type: Date },
    endAt: { type: Date },
    applicableCategories: [
      { type: Schema.Types.ObjectId, ref: "Category" },
    ],
    applicableProducts: [{ type: Schema.Types.ObjectId, ref: "Product" }],
    applicableUserIds: [{ type: Schema.Types.ObjectId, ref: "User" }],
    applicableUserRoles: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

CouponSchema.index({ code: 1 }, { unique: true });
CouponSchema.index({ isActive: 1, startAt: 1, endAt: 1 });

export const Coupon: Model<CouponDocument> =
  mongoose.models.Coupon ||
  mongoose.model<CouponDocument>("Coupon", CouponSchema);




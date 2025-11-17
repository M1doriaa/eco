import mongoose, { Schema, type Document, type Model } from "mongoose";

interface ProductMedia {
  url: string;
  alt?: string;
  isPrimary?: boolean;
}

interface VariantOption {
  name: string;
  value: string;
}

export interface ProductVariant {
  sku: string;
  name: string;
  price: number;
  salePrice?: number;
  stock: number;
  options: VariantOption[];
  images: ProductMedia[];
}

interface ProductAttribute {
  key: string;
  value: string;
}

interface Review {
  user: mongoose.Types.ObjectId;
  rating: number;
  comment?: string;
  createdAt: Date;
  images?: string[];
}

export interface ProductDocument extends Document {
  name: string;
  slug: string;
  sku: string;
  description?: string;
  shortDescription?: string;
  price: number;
  salePrice?: number;
  categories: mongoose.Types.ObjectId[];
  brand?: string;
  tags: string[];
  images: ProductMedia[];
  variants: ProductVariant[];
  attributes: ProductAttribute[];
  stock: number;
  status: "draft" | "published" | "archived";
  featured: boolean;
  isFlashSale: boolean;
  flashSaleEndsAt?: Date;
  rating: number;
  ratingCount: number;
  reviews: Review[];
  createdAt: Date;
  updatedAt: Date;
  seoTitle?: string;
  seoDescription?: string;
  weight?: number;
  dimension?: {
    length: number;
    width: number;
    height: number;
  };
}

const MediaSchema = new Schema<ProductMedia>(
  {
    url: { type: String, required: true },
    alt: { type: String },
    isPrimary: { type: Boolean, default: false },
  },
  { _id: false },
);

const VariantOptionSchema = new Schema<VariantOption>(
  {
    name: { type: String, required: true },
    value: { type: String, required: true },
  },
  { _id: false },
);

const ProductVariantSchema = new Schema<ProductVariant>(
  {
    sku: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    salePrice: { type: Number },
    stock: { type: Number, default: 0 },
    options: { type: [VariantOptionSchema], default: [] },
    images: { type: [MediaSchema], default: [] },
  },
  { _id: false },
);

const AttributeSchema = new Schema<ProductAttribute>(
  {
    key: { type: String, required: true },
    value: { type: String, required: true },
  },
  { _id: false },
);

const ReviewSchema = new Schema<Review>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String },
    images: [{ type: String }],
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const ProductSchema = new Schema<ProductDocument>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    sku: { type: String, required: true, unique: true },
    description: { type: String },
    shortDescription: { type: String },
    price: { type: Number, required: true },
    salePrice: { type: Number },
    categories: [{ type: Schema.Types.ObjectId, ref: "Category" }],
    brand: { type: String },
    tags: { type: [String], default: [] },
    images: { type: [MediaSchema], default: [] },
    variants: { type: [ProductVariantSchema], default: [] },
    attributes: { type: [AttributeSchema], default: [] },
    stock: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
    },
    featured: { type: Boolean, default: false },
    isFlashSale: { type: Boolean, default: false },
    flashSaleEndsAt: { type: Date },
    rating: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    reviews: { type: [ReviewSchema], default: [] },
    seoTitle: { type: String },
    seoDescription: { type: String },
    weight: { type: Number },
    dimension: {
      length: { type: Number },
      width: { type: Number },
      height: { type: Number },
    },
  },
  { timestamps: true },
);

ProductSchema.index({ slug: 1 }, { unique: true });
ProductSchema.index({ sku: 1 }, { unique: true });
ProductSchema.index({ categories: 1 });
ProductSchema.index({ featured: 1, status: 1 });
ProductSchema.index({ isFlashSale: 1, flashSaleEndsAt: 1 });
ProductSchema.index({
  name: "text",
  description: "text",
  tags: "text",
  brand: "text",
});

export const Product: Model<ProductDocument> =
  mongoose.models.Product || mongoose.model<ProductDocument>("Product", ProductSchema);



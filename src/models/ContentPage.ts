import mongoose, { Schema, type Document, type Model } from "mongoose";

export type PageType =
  | "about"
  | "contact"
  | "privacy"
  | "terms"
  | "shipping"
  | "return"
  | "custom";

export interface ContentPageDocument extends Document {
  title: string;
  slug: string;
  content: string;
  type: PageType;
  isPublished: boolean;
  metaTitle?: string;
  metaDescription?: string;
  createdBy?: mongoose.Types.ObjectId;
  updatedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ContentPageSchema = new Schema<ContentPageDocument>(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    content: { type: String, required: true },
    type: {
      type: String,
      enum: ["about", "contact", "privacy", "terms", "shipping", "return", "custom"],
      default: "custom",
    },
    isPublished: { type: Boolean, default: true },
    metaTitle: { type: String },
    metaDescription: { type: String },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

ContentPageSchema.index({ slug: 1 }, { unique: true });
ContentPageSchema.index({ type: 1 });

export const ContentPage: Model<ContentPageDocument> =
  mongoose.models.ContentPage ||
  mongoose.model<ContentPageDocument>("ContentPage", ContentPageSchema);



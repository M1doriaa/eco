import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface EmailSubscriptionDocument extends Document {
  email: string;
  name?: string;
  tags: string[];
  isActive: boolean;
  unsubscribedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const EmailSubscriptionSchema = new Schema<EmailSubscriptionDocument>(
  {
    email: { type: String, required: true, unique: true, lowercase: true },
    name: { type: String },
    tags: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
    unsubscribedAt: { type: Date },
  },
  { timestamps: true },
);

EmailSubscriptionSchema.index({ email: 1 }, { unique: true });
EmailSubscriptionSchema.index({ tags: 1 });
EmailSubscriptionSchema.index({ isActive: 1 });

export const EmailSubscription: Model<EmailSubscriptionDocument> =
  mongoose.models.EmailSubscription ||
  mongoose.model<EmailSubscriptionDocument>(
    "EmailSubscription",
    EmailSubscriptionSchema,
  );




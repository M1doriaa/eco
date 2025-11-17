import mongoose, { Schema, type Document, type Model } from "mongoose";

export type OrderStatus =
  | "pending"
  | "awaiting_payment"
  | "processing"
  | "packaging"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

export type PaymentMethod =
  | "cod"
  | "bank_transfer"
  | "vnpay"
  | "momo"
  | "zalopay"
  | "shopeepay"
  | "stripe"
  | "paypal";

export type PaymentStatus = "unpaid" | "paid" | "refunded" | "failed";

export interface OrderItem {
  product: mongoose.Types.ObjectId;
  variantId?: string;
  name: string;
  sku: string;
  price: number;
  salePrice?: number;
  quantity: number;
  image?: string;
  options?: Record<string, string>;
}

export interface ShippingAddress {
  recipientName: string;
  phone: string;
  street: string;
  ward: string;
  district: string;
  province: string;
  note?: string;
}

export interface TimelineEntry {
  status: OrderStatus;
  timestamp: Date;
  note?: string;
  actor?: mongoose.Types.ObjectId;
}

export interface OrderDocument extends Document {
  code: string;
  user?: mongoose.Types.ObjectId;
  guestEmail?: string;
  items: OrderItem[];
  coupon?: mongoose.Types.ObjectId;
  shippingAddress: ShippingAddress;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  shippingFee: number;
  subTotal: number;
  discount: number;
  total: number;
  status: OrderStatus;
  timeline: TimelineEntry[];
  shippingProvider?: string;
  trackingNumber?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema<OrderItem>(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    variantId: { type: String },
    name: { type: String, required: true },
    sku: { type: String, required: true },
    price: { type: Number, required: true },
    salePrice: { type: Number },
    quantity: { type: Number, required: true },
    image: { type: String },
    options: { type: Schema.Types.Mixed },
  },
  { _id: false },
);

const ShippingAddressSchema = new Schema<ShippingAddress>(
  {
    recipientName: { type: String, required: true },
    phone: { type: String, required: true },
    street: { type: String, required: true },
    ward: { type: String, required: true },
    district: { type: String, required: true },
    province: { type: String, required: true },
    note: { type: String },
  },
  { _id: false },
);

const TimelineSchema = new Schema<TimelineEntry>(
  {
    status: {
      type: String,
      enum: [
        "pending",
        "awaiting_payment",
        "processing",
        "packaging",
        "shipped",
        "delivered",
        "cancelled",
        "refunded",
      ],
      required: true,
    },
    timestamp: { type: Date, default: Date.now },
    note: { type: String },
    actor: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { _id: false },
);

const OrderSchema = new Schema<OrderDocument>(
  {
    code: { type: String, required: true, unique: true },
    user: { type: Schema.Types.ObjectId, ref: "User" },
    guestEmail: { type: String },
    items: { type: [OrderItemSchema], required: true },
    coupon: { type: Schema.Types.ObjectId, ref: "Coupon" },
    shippingAddress: { type: ShippingAddressSchema, required: true },
    paymentMethod: { type: String, required: true },
    paymentStatus: {
      type: String,
      enum: ["unpaid", "paid", "refunded", "failed"],
      default: "unpaid",
    },
    shippingFee: { type: Number, default: 0 },
    subTotal: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    total: { type: Number, required: true },
    status: {
      type: String,
      enum: [
        "pending",
        "awaiting_payment",
        "processing",
        "packaging",
        "shipped",
        "delivered",
        "cancelled",
        "refunded",
      ],
      default: "pending",
    },
    timeline: { type: [TimelineSchema], default: [] },
    shippingProvider: { type: String },
    trackingNumber: { type: String },
    notes: { type: String },
  },
  { timestamps: true },
);

OrderSchema.index({ code: 1 }, { unique: true });
OrderSchema.index({ user: 1, createdAt: -1 });
OrderSchema.index({ status: 1 });
OrderSchema.index({ paymentStatus: 1 });
OrderSchema.index({ createdAt: -1 });

export const Order: Model<OrderDocument> =
  mongoose.models.Order || mongoose.model<OrderDocument>("Order", OrderSchema);




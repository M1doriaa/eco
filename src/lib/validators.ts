import { z } from "zod";

const imageUrlSchema = z
  .string()
  .min(1, "Vui lòng cung cấp đường dẫn ảnh")
  .refine((value) => {
    const trimmed = value.trim();
    if (!trimmed) return false;
    if (trimmed.startsWith("/")) return true;
    try {
      // URL tuyệt đối hợp lệ
      new URL(trimmed);
      return true;
    } catch {
      return false;
    }
  }, "Đường dẫn ảnh không hợp lệ (chấp nhận URL tuyệt đối hoặc bắt đầu bằng /)");

export const registerSchema = z.object({
  name: z.string().min(2, "Tên tối thiểu 2 ký tự"),
  email: z.string().email("Email không hợp lệ"),
  password: z.string().min(6, "Mật khẩu tối thiểu 6 ký tự"),
  confirmPassword: z.string().min(6),
  marketingOptIn: z.boolean().optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const addressSchema = z.object({
  label: z.string().min(2),
  recipientName: z.string().min(2),
  phone: z.string().min(8),
  street: z.string().min(3),
  ward: z.string().min(2),
  district: z.string().min(2),
  province: z.string().min(2),
  isDefault: z.boolean().optional(),
});

export const productSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2).optional(),
  sku: z.string().min(2),
  description: z.string().optional(),
  shortDescription: z.string().optional(),
  price: z.number().min(0),
  salePrice: z.number().min(0).optional(),
  categories: z.array(z.string().min(1)).optional(),
  brand: z.string().optional(),
  tags: z.array(z.string()).optional(),
  images: z
    .array(
      z.object({
        url: imageUrlSchema,
        alt: z.string().optional(),
        isPrimary: z.boolean().optional(),
      }),
    )
    .min(1),
  variants: z
    .array(
      z.object({
        sku: z.string(),
        name: z.string(),
        price: z.number().min(0),
        salePrice: z.number().min(0).optional(),
        stock: z.number().min(0),
        options: z
          .array(
            z.object({
              name: z.string(),
              value: z.string(),
            }),
          )
          .optional(),
        images: z
          .array(
            z.object({
              url: z.string().url(),
              alt: z.string().optional(),
              isPrimary: z.boolean().optional(),
            }),
          )
          .optional(),
      }),
    )
    .optional(),
  attributes: z
    .array(
      z.object({
        key: z.string(),
        value: z.string(),
      }),
    )
    .optional(),
  stock: z.number().min(0),
  status: z.enum(["draft", "published", "archived"]).optional(),
  featured: z.boolean().optional(),
  isFlashSale: z.boolean().optional(),
  flashSaleEndsAt: z.string().datetime().optional(),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
  weight: z.number().optional(),
  dimension: z
    .object({
      length: z.number(),
      width: z.number(),
      height: z.number(),
    })
    .optional(),
});

export const couponSchema = z.object({
  code: z.string().min(3),
  description: z.string().optional(),
  discountType: z.enum(["percentage", "fixed_amount", "free_shipping"]),
  discountValue: z.number().min(0),
  minimumOrderValue: z.number().min(0).optional(),
  maximumDiscountValue: z.number().min(0).optional(),
  usageLimit: z.number().min(1).optional(),
  startAt: z.string().datetime().optional(),
  endAt: z.string().datetime().optional(),
  applicableCategories: z.array(z.string()).optional(),
  applicableProducts: z.array(z.string()).optional(),
  applicableUserIds: z.array(z.string()).optional(),
  applicableUserRoles: z.array(z.string()).optional(),
  isActive: z.boolean().optional(),
});

export const checkoutSchema = z.object({
  customer: z.object({
    name: z.string().min(2),
    email: z.string().email(),
    phone: z.string().min(8),
  }),
  shipping: z.object({
    recipientName: z.string().min(2),
    phone: z.string().min(8),
    street: z.string().min(3),
    ward: z.string().min(2),
    district: z.string().min(2),
    province: z.string().min(2),
    note: z.string().optional(),
  }),
  items: z
    .array(
      z.object({
        productId: z.string(),
        variantId: z.string().optional(),
        name: z.string(),
        sku: z.string(),
        price: z.number(),
        salePrice: z.number().optional(),
        quantity: z.number().min(1),
        image: z.string().optional(),
        options: z.record(z.string()).optional(),
        stock: z.number().min(0),
      }),
    )
    .min(1),
  couponCode: z.string().optional(),
  paymentMethod: z.enum([
    "cod",
    "bank_transfer",
    "vnpay",
    "momo",
    "zalopay",
    "shopeepay",
    "stripe",
    "paypal",
  ]),
  note: z.string().optional(),
});



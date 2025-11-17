export const ORDER_STATUS_LABELS: Record<string, string> = {
  pending: "Chờ xác nhận",
  awaiting_payment: "Chờ thanh toán",
  processing: "Đang xử lý",
  packaging: "Đang đóng gói",
  shipped: "Đã giao đơn vị vận chuyển",
  delivered: "Đã giao",
  cancelled: "Đã hủy",
  refunded: "Đã hoàn tiền",
};

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  cod: "Thanh toán khi nhận hàng (COD)",
  bank_transfer: "Chuyển khoản ngân hàng",
  vnpay: "VNPay",
  momo: "MoMo",
  zalopay: "ZaloPay",
  shopeepay: "ShopeePay",
  stripe: "Thẻ quốc tế (Stripe)",
  paypal: "PayPal",
};

export const DEFAULT_PAGE_SIZE = 12;




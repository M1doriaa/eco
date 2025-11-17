import { Breadcrumb } from "@/components/common/Breadcrumb";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";

export default function CheckoutPage() {
  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: "Giỏ hàng", href: "/cart" },
          { label: "Thanh toán" },
        ]}
      />
      <h1 className="text-2xl font-semibold text-neutral-800">
        Thanh toán đơn hàng
      </h1>
      <CheckoutForm />
    </div>
  );
}




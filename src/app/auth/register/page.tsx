import Link from "next/link";
import { Breadcrumb } from "@/components/common/Breadcrumb";
import { RegisterForm } from "@/components/auth/RegisterForm";

export default function RegisterPage() {
  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: "Tài khoản", href: "/account" },
          { label: "Đăng ký" },
        ]}
      />
      <div className="mx-auto max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-neutral-800">
            Tạo tài khoản mới
          </h1>
          <p className="mt-2 text-sm text-neutral-500">
            Cùng xây dựng cửa hàng online chuyên nghiệp chỉ trong vài phút.
          </p>
        </div>
        <RegisterForm />
        <p className="text-center text-sm text-neutral-500">
          Đã có tài khoản?{" "}
          <Link href="/auth/login" className="font-semibold text-emerald-600">
            Đăng nhập
          </Link>
        </p>
      </div>
    </div>
  );
}




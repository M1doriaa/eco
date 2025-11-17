import Link from "next/link";
import { Breadcrumb } from "@/components/common/Breadcrumb";
import { LoginForm } from "@/components/auth/LoginForm";

export default function LoginPage() {
  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: "Tài khoản", href: "/account" },
          { label: "Đăng nhập" },
        ]}
      />
      <div className="mx-auto max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-neutral-800">
            Đăng nhập tài khoản
          </h1>
          <p className="mt-2 text-sm text-neutral-500">
            Chào mừng bạn quay lại với Next Commerce.
          </p>
        </div>
        <LoginForm />
        <p className="text-center text-sm text-neutral-500">
          Chưa có tài khoản?{" "}
          <Link href="/auth/register" className="font-semibold text-emerald-600">
            Đăng ký ngay
          </Link>
        </p>
      </div>
    </div>
  );
}




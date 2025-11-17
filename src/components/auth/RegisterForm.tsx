"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema } from "@/lib/validators";
import { apiFetch } from "@/services/api-client";
import { useState } from "react";
import { useRouter } from "next/navigation";

type RegisterFormValues = z.infer<typeof registerSchema>;

export function RegisterForm() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormValues) => {
    setMessage("");
    setErrorMessage("");
    try {
      const response = await apiFetch("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(data),
      });
      if (response.success) {
        setMessage("Đăng ký thành công! Bạn có thể đăng nhập ngay bây giờ.");
        setTimeout(() => router.push("/auth/login"), 1200);
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Không thể đăng ký.",
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm"
    >
      <div>
        <label className="text-sm font-medium text-neutral-600">Họ và tên</label>
        <input
          {...register("name")}
          className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
        />
        {errors.name && (
          <p className="mt-1 text-xs text-rose-500">{errors.name.message}</p>
        )}
      </div>
      <div>
        <label className="text-sm font-medium text-neutral-600">Email</label>
        <input
          type="email"
          {...register("email")}
          className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
        />
        {errors.email && (
          <p className="mt-1 text-xs text-rose-500">{errors.email.message}</p>
        )}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="text-sm font-medium text-neutral-600">
            Mật khẩu
          </label>
          <input
            type="password"
            {...register("password")}
            className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          />
          {errors.password && (
            <p className="mt-1 text-xs text-rose-500">
              {errors.password.message}
            </p>
          )}
        </div>
        <div>
          <label className="text-sm font-medium text-neutral-600">
            Xác nhận mật khẩu
          </label>
          <input
            type="password"
            {...register("confirmPassword")}
            className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          />
          {errors.confirmPassword && (
            <p className="mt-1 text-xs text-rose-500">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm text-neutral-600">
        <input type="checkbox" {...register("marketingOptIn")} />
        Tôi đồng ý nhận email khuyến mãi định kỳ
      </label>
      {message && (
        <div className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-600">
          {message}
        </div>
      )}
      {errorMessage && (
        <div className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">
          {errorMessage}
        </div>
      )}
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:bg-neutral-300"
      >
        {isSubmitting ? "Đang đăng ký..." : "Tạo tài khoản"}
      </button>
    </form>
  );
}




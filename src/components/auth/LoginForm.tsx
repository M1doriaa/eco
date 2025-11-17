"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "@/lib/validators";
import { z } from "zod";
import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginForm() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormValues) => {
    setErrorMessage("");
    const response = await signIn("credentials", {
      ...data,
      redirect: false,
    });
    if (response?.error) {
      setErrorMessage("Email hoặc mật khẩu chưa đúng.");
      return;
    }
    router.push("/account");
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm"
    >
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
      <div>
        <label className="text-sm font-medium text-neutral-600">Mật khẩu</label>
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
        {isSubmitting ? "Đang đăng nhập..." : "Đăng nhập"}
      </button>
    </form>
  );
}




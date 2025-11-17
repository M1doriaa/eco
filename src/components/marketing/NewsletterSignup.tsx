"use client";

import { useState } from "react";
import { subscribeNewsletter } from "@/services/marketing-service";

export function NewsletterSignup() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("loading");
    try {
      await subscribeNewsletter(email, name);
      setStatus("success");
      setMessage("Đăng ký thành công! Hãy kiểm tra email của bạn.");
      setEmail("");
      setName("");
    } catch (error) {
      setStatus("error");
      setMessage(
        error instanceof Error ? error.message : "Không thể đăng ký, vui lòng thử lại.",
      );
    }
  };

  return (
    <section className="rounded-3xl bg-black px-6 py-10 text-white">
      <div className="mx-auto max-w-3xl text-center">
        <h3 className="text-2xl font-semibold uppercase tracking-[0.3em]">
          hangthethao insider
        </h3>
        <p className="mt-3 text-sm text-neutral-300">
          Trở thành người đầu tiên nhận thông báo ra mắt sản phẩm giới hạn, sự kiện đặc
          biệt và ưu đãi dành riêng cho thành viên hangthethao.
        </p>
        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3 md:flex-row">
          <input
            type="text"
            placeholder="Tên của bạn"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="w-full rounded-full border border-neutral-700 bg-white px-4 py-3 text-base text-neutral-800 focus:border-black focus:outline-none"
          />
          <input
            type="email"
            placeholder="Email của bạn"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            className="w-full rounded-full border border-neutral-700 bg-white px-4 py-3 text-base text-neutral-800 focus:border-black focus:outline-none"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            className="rounded-full bg-white px-6 py-3 font-semibold uppercase tracking-wide text-black transition hover:bg-neutral-200 disabled:opacity-70"
          >
            {status === "loading" ? "Đang gửi..." : "Đăng ký ngay"}
          </button>
        </form>
        {status !== "idle" && (
          <p className="mt-3 text-sm text-neutral-400">{message}</p>
        )}
      </div>
    </section>
  );
}



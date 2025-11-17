import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Providers } from "@/components/layout/Providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "hangthethao | Phong cách thể thao hiện đại",
  description:
    "hangthethao mang đến trải nghiệm mua sắm thể thao cao cấp, bắt trọn xu hướng với những bộ sưu tập mới nhất dành cho mọi vận động viên.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body
        className={`${geistSans.variable} ${geistMono.variable} bg-white text-neutral-900 antialiased`}
      >
        <Providers>
          <Header />
          <main className="mx-auto min-h-screen w-full max-w-[1200px] px-4 py-12 sm:px-6 lg:px-10">
            {children}
          </main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}


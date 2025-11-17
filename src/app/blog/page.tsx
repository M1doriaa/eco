import Link from "next/link";
import Image from "next/image";
import { connectDB } from "@/lib/db";
import { BlogPost } from "@/models/BlogPost";
import { Breadcrumb } from "@/components/common/Breadcrumb";
import { formatDate } from "@/utils/format";

export default async function BlogPage() {
  await connectDB();
  const posts = await BlogPost.find({ isPublished: true })
    .sort({ publishedAt: -1 })
    .lean();

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: "Blog & Tin tức" }]} />
      <h1 className="text-3xl font-semibold text-neutral-800">
        Kiến thức vận hành & Marketing
      </h1>
      <p className="text-sm text-neutral-500">
        Tổng hợp kiến thức hữu ích giúp bạn tối ưu vận hành cửa hàng, xây dựng
        chiến dịch marketing hiệu quả và chăm sóc khách hàng chuyên nghiệp.
      </p>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <Link
            key={post._id.toString()}
            href={`/blog/${post.slug}`}
            className="group flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="relative h-48 w-full bg-neutral-100">
              <Image
                src={
                  post.coverImage ??
                  "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=80"
                }
                alt={post.title}
                fill
                className="object-cover transition duration-500 group-hover:scale-105"
              />
            </div>
            <div className="flex flex-1 flex-col gap-3 p-4">
              <span className="text-xs font-semibold uppercase tracking-wide text-emerald-500">
                {formatDate(post.publishedAt as Date)}
              </span>
              <h2 className="line-clamp-2 text-lg font-semibold text-neutral-800">
                {post.title}
              </h2>
              <p className="text-sm text-neutral-500 line-clamp-3">
                {post.excerpt ??
                  "Khám phá cách triển khai chiến dịch marketing hiệu quả cho cửa hàng của bạn."}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}




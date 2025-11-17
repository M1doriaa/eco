import { notFound } from "next/navigation";
import Image from "next/image";
import { connectDB } from "@/lib/db";
import { BlogPost } from "@/models/BlogPost";
import { Breadcrumb } from "@/components/common/Breadcrumb";
import { formatDate } from "@/utils/format";

interface BlogDetailPageProps {
  params: { slug: string };
}

export default async function BlogDetailPage({ params }: BlogDetailPageProps) {
  await connectDB();
  const post = await BlogPost.findOne({
    slug: params.slug,
    isPublished: true,
  })
    .populate("author", "name")
    .lean();

  if (!post) {
    notFound();
  }

  return (
    <article className="space-y-6">
      <Breadcrumb
        items={[
          { label: "Blog & Tin tức", href: "/blog" },
          { label: post.title },
        ]}
      />
      <header className="space-y-4">
        <h1 className="text-3xl font-semibold text-neutral-800">{post.title}</h1>
        <div className="text-sm text-neutral-500">
          <p>
            {formatDate(post.publishedAt as Date)} • Tác giả:{" "}
            {post.author?.name ?? "Next Commerce Team"}
          </p>
          {post.tags?.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2 text-xs">
              {post.tags.map((tag: string) => (
                <span
                  key={tag}
                  className="rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-600"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
        {post.coverImage && (
          <div className="relative h-80 w-full overflow-hidden rounded-3xl bg-neutral-100">
            <Image
              src={post.coverImage}
              alt={post.title}
              fill
              className="object-cover"
            />
          </div>
        )}
      </header>
      <section
        className="prose prose-neutral max-w-none"
        dangerouslySetInnerHTML={{ __html: post.content }}
      />
    </article>
  );
}




import { notFound } from "next/navigation";
import { connectDB } from "@/lib/db";
import { ContentPage } from "@/models/ContentPage";
import { Breadcrumb } from "@/components/common/Breadcrumb";

interface StaticPageProps {
  params: { slug: string };
}

export default async function StaticPage({ params }: StaticPageProps) {
  await connectDB();
  const page = await ContentPage.findOne({
    slug: params.slug,
    isPublished: true,
  }).lean();

  if (!page) {
    notFound();
  }

  return (
    <article className="space-y-6">
      <Breadcrumb
        items={[
          { label: page.title },
        ]}
      />
      <h1 className="text-3xl font-semibold text-neutral-800">{page.title}</h1>
      <div
        className="prose prose-neutral max-w-none"
        dangerouslySetInnerHTML={{ __html: page.content }}
      />
    </article>
  );
}




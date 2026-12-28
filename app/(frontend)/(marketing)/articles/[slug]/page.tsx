import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RichText } from "@payloadcms/richtext-lexical/react";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { getArticleBySlug } from "@/lib/cms/articles";
import { getMediaAlt, getMediaUrl } from "@/lib/cms/media";
import { RelativeTime } from "../../_components/relative-time";

type Args = {
  params: Promise<{ slug: string }>;
};

const categoryLabels = {
  news: "News",
  review: "Review",
  guide: "Car Help & Advice",
} as const;

function ArticleSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-6 w-32" />
      <Skeleton className="h-10 w-3/4" />
      <Skeleton className="aspect-video w-full rounded-lg" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
    </div>
  );
}

async function ArticleBody({ slug }: { slug: string }) {
  const article = await getArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  const imageUrl =
    getMediaUrl(article.coverImage, "hero") ??
    getMediaUrl(article.coverImage);

  return (
    <article>
      <Link
        href="/services/ratings"
        className="text-sm font-medium text-accent hover:text-accent-foreground"
      >
        &larr; Back to News &amp; Reviews
      </Link>

      <div className="mt-4">
        <span className="text-xs font-semibold uppercase tracking-wide text-accent">
          {categoryLabels[article.category]}
        </span>
        <h1 className="mt-2 text-3xl font-semibold text-slate-800 md:text-4xl">
          {article.title}
        </h1>
        <div className="mt-3 text-sm font-medium text-accent">
          <RelativeTime date={article.publishedAt} /> |{" "}
          <span>{article.author}</span>
        </div>
      </div>

      {imageUrl ? (
        <div className="relative mt-6 aspect-video overflow-hidden rounded-lg bg-gray-200">
          <Image
            fill
            src={imageUrl}
            alt={getMediaAlt(article.coverImage, article.title)}
            className="object-cover"
            sizes="(max-width: 896px) 100vw, 896px"
          />
        </div>
      ) : null}

      <p className="mt-6 text-lg font-medium text-gray-600">
        {article.excerpt}
      </p>

      <div className="mt-6 space-y-4 text-base leading-7 text-gray-700 [&_a]:text-accent [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-accent [&_blockquote]:pl-4 [&_blockquote]:italic [&_h2]:mt-6 [&_h2]:text-2xl [&_h2]:font-semibold [&_h3]:mt-6 [&_h3]:text-xl [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6">
        <RichText data={article.content} />
      </div>
    </article>
  );
}

export async function generateMetadata({ params }: Args) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    return {
      title: "Article not found | Simukuza Automotive",
    };
  }

  return {
    title: `${article.title} | Simukuza Automotive`,
    description: article.excerpt,
  };
}

const ArticlePage = ({ params }: Args) => {
  return (
    <div className="mx-auto max-w-4xl px-4 pb-16 pt-32">
      <Suspense fallback={<ArticleSkeleton />}>
        {params.then(({ slug }) => (
          <ArticleBody slug={slug} />
        ))}
      </Suspense>
    </div>
  );
};

export default ArticlePage;

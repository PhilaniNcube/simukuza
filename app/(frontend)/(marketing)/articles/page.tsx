import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { getArticles, type ArticleWithMedia } from "@/lib/cms/articles";
import { getMediaAlt, getMediaUrl } from "@/lib/cms/media";
import { RelativeTime } from "../_components/relative-time";

const categoryLabels = {
  news: "News",
  review: "Review",
  guide: "Car Help & Advice",
} as const;

function ArticlesGridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="flex flex-col overflow-hidden rounded-lg bg-white shadow-lg"
        >
          <Skeleton className="aspect-video w-full rounded-none" />
          <div className="flex flex-1 flex-col p-5">
            <Skeleton className="mb-3 h-3 w-24" />
            <Skeleton className="mb-3 h-6 w-4/5" />
            <Skeleton className="mb-2 h-4 w-full" />
            <Skeleton className="mb-4 h-4 w-2/3" />
            <Skeleton className="mt-auto h-4 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

async function ArticlesGrid() {
  let articles: ArticleWithMedia[];
  try {
    articles = await getArticles({ limit: 50 });
  } catch (error) {
    console.error("[articles] Failed to load articles", error);
    return (
      <p className="text-gray-600">
        Unable to load articles right now. Please check back soon.
      </p>
    );
  }

  if (articles.length === 0) {
    return <p className="text-gray-600">No articles have been published yet.</p>;
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {articles.map((article) => {
        const imageUrl =
          getMediaUrl(article.coverImage, "card") ??
          getMediaUrl(article.coverImage);

        return (
          <Link
            key={article.id}
            href={`/articles/${article.slug}`}
            className="group flex flex-col overflow-hidden rounded-lg bg-white shadow-lg transition-shadow duration-300 hover:shadow-xl"
          >
            <div className="relative aspect-video w-full overflow-hidden bg-gray-200">
              {imageUrl ? (
                <Image
                  fill
                  src={imageUrl}
                  alt={getMediaAlt(article.coverImage, article.title)}
                  className="object-cover"
                  sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                />
              ) : null}
            </div>
            <div className="flex flex-1 flex-col p-5">
              <span className="mb-2 text-xs font-semibold uppercase tracking-wide text-accent">
                {categoryLabels[article.category]}
              </span>
              <h2 className="mb-2 text-xl font-semibold group-hover:text-accent-foreground">
                {article.title}
              </h2>
              <p className="mb-4 flex-1 text-gray-600">{article.excerpt}</p>
              <div className="text-sm font-medium text-accent">
                <RelativeTime date={article.publishedAt} /> |{" "}
                <span>{article.author}</span>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

const ArticlesPage = () => {
  return (
    <div className="pt-32 pb-16">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-slate-700 md:text-4xl">
            News &amp;{" "}
            <span className="italic font-extrabold text-accent">Reviews</span>
          </h1>
          <p className="mt-2 text-gray-600">
            The latest car news, reviews and buying advice from Simukuza.
          </p>
        </div>

        <Suspense fallback={<ArticlesGridSkeleton />}>
          <ArticlesGrid />
        </Suspense>
      </div>
    </div>
  );
};

export default ArticlesPage;

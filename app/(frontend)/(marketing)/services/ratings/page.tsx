import Image from "next/image";
import Link from "next/link";
import { getArticles } from "@/lib/cms/articles";
import { getMediaAlt, getMediaUrl } from "@/lib/cms/media";
import { RelativeTime } from "../../_components/relative-time";

const categoryLabels = {
  news: "News",
  review: "Review",
  guide: "Car Help & Advice",
} as const;

const Ratings = async () => {
  const articles = await getArticles({ limit: 50 });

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

        {articles.length === 0 ? (
          <p className="text-gray-600">No articles have been published yet.</p>
        ) : (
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
                  <div className="relative aspect-video bg-gray-200">
                    {imageUrl ? (
                      <Image
                        width={1000}
                        height={1000}
                        src={imageUrl}
                        alt={getMediaAlt(article.coverImage, article.title)}
                        className="h-full w-full object-cover"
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
                    <p className="mb-4 flex-1 text-gray-600">
                      {article.excerpt}
                    </p>
                    <div className="text-sm font-medium text-accent">
                      <RelativeTime date={article.publishedAt} /> |{" "}
                      <span>{article.author}</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Ratings;

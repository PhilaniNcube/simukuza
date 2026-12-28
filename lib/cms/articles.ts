import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { getPayload } from "payload";
import config from "@payload-config";

import type { Article, Media } from "@/payload-types";
import { ARTICLES_CACHE_TAG } from "./revalidate";

export type ArticleCategory = Article["category"];

export type ArticleWithMedia = Omit<Article, "coverImage"> & {
  coverImage: Media | null;
};

function normalizeArticle(doc: Article): ArticleWithMedia {
  const coverImage =
    typeof doc.coverImage === "object" && doc.coverImage !== null
      ? doc.coverImage
      : null;

  return {
    ...doc,
    coverImage,
  };
}

/**
 * Fetches published articles, newest first. Cached with the `articles` tag;
 * Payload collections invalidate that tag after changes and deletes.
 */
export async function getArticles({
  categories,
  limit = 3,
}: {
  categories?: ArticleCategory[];
  limit?: number;
} = {}): Promise<ArticleWithMedia[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(ARTICLES_CACHE_TAG);

  const payload = await getPayload({ config });

  const result = await payload.find({
    collection: "articles",
    where: {
      _status: { equals: "published" },
      ...(categories?.length
        ? {
            category: { in: categories },
          }
        : {}),
    },
    sort: "-publishedAt",
    limit,
    depth: 1,
  });

  return result.docs.map(normalizeArticle);
}

export async function getArticleBySlug(
  slug: string
): Promise<ArticleWithMedia | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(ARTICLES_CACHE_TAG);

  const payload = await getPayload({ config });

  const result = await payload.find({
    collection: "articles",
    where: {
      slug: { equals: slug },
      _status: { equals: "published" },
    },
    limit: 1,
    depth: 1,
  });

  const article = result.docs[0];

  return article ? normalizeArticle(article) : null;
}

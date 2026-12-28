export const ARTICLES_CACHE_TAG = "articles";

/**
 * Invalidate the cached article queries. Payload hooks also run from CLI
 * scripts, where there is no Next.js request/cache scope, so ignore errors.
 * `next/cache` is imported dynamically so the Payload CLI can load the config
 * with plain Node.js.
 */
export async function revalidateArticlesCache() {
  try {
    const { revalidateTag } = await import("next/cache");
    revalidateTag(ARTICLES_CACHE_TAG, "max");
  } catch {
    // Outside of a Next.js request (e.g. migrations or seed scripts).
  }
}

import type { Media } from "@/payload-types";

export type MediaSize = "thumbnail" | "card" | "hero";

/**
 * Resolves the public URL for a Payload media document. Prefers the requested
 * image size when Payload/sharp generated one, and falls back to the original.
 */
export function getMediaUrl(
  media: Media | number | null | undefined,
  size?: MediaSize
): string | null {
  if (!media || typeof media === "number") {
    return null;
  }

  const sizedUrl = size ? media.sizes?.[size]?.url : undefined;

  return sizedUrl || media.url || null;
}

export function getMediaAlt(
  media: Media | number | null | undefined,
  fallback: string
): string {
  if (!media || typeof media === "number") {
    return fallback;
  }

  return media.alt || fallback;
}

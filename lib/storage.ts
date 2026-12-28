const getPublicBaseUrl = () =>
  (process.env.NEXT_PUBLIC_R2_PUBLIC_URL ?? "").replace(/\/+$/, "");

/**
 * Builds the public URL for an object stored in the Cloudflare R2 bucket.
 * If the value is already an absolute URL (e.g. legacy rows), it is returned
 * untouched so older data keeps rendering.
 */
export function getPublicImageUrl(key: string | null | undefined) {
  if (!key) {
    return "/images/logo_white.svg";
  }

  if (/^https?:\/\//i.test(key)) {
    return key;
  }

  const baseUrl = getPublicBaseUrl();
  const normalizedKey = key.replace(/^\/+/, "");

  return baseUrl ? `${baseUrl}/${normalizedKey}` : `/${normalizedKey}`;
}

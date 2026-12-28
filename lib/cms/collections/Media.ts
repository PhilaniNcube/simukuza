import type { CollectionConfig } from "payload";
import { revalidateArticlesCache } from "../revalidate.ts";

const isAuthenticated = ({ req }: { req: { user?: unknown } }) =>
  Boolean(req.user);

/**
 * Media uploads are stored in Cloudflare R2 through the S3-compatible API
 * (configured in `payload.config.ts`).
 */
export const Media: CollectionConfig = {
  slug: "media",
  admin: {
    useAsTitle: "alt",
    defaultColumns: ["alt", "filename", "mimeType", "filesize", "updatedAt"],
  },
  access: {
    read: () => true,
    create: isAuthenticated,
    update: isAuthenticated,
    delete: isAuthenticated,
  },
  hooks: {
    // Article queries populate `coverImage`, so media edits invalidate them too.
    afterChange: [() => revalidateArticlesCache()],
    afterDelete: [() => revalidateArticlesCache()],
  },
  upload: {
    mimeTypes: ["image/*"],
    adminThumbnail: "thumbnail",
    imageSizes: [
      {
        name: "thumbnail",
        width: 400,
        withoutEnlargement: true,
      },
      {
        name: "card",
        width: 768,
        withoutEnlargement: true,
      },
      {
        name: "hero",
        width: 1600,
        withoutEnlargement: true,
      },
    ],
  },
  fields: [
    {
      name: "alt",
      type: "text",
      required: true,
    },
    {
      name: "caption",
      type: "text",
    },
  ],
};

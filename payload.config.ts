import path from "path";
import { fileURLToPath } from "url";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import type { SQLiteTable } from "@payloadcms/db-sqlite/drizzle/sqlite-core";
import { resendAdapter } from "@payloadcms/email-resend";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { s3Storage } from "@payloadcms/storage-s3";
import { buildConfig } from "payload";
import sharp from "sharp";

import { Articles } from "./lib/cms/collections/Articles.ts";
import { CmsUsers } from "./lib/cms/collections/CmsUsers.ts";
import { Media } from "./lib/cms/collections/Media.ts";
import * as appSchema from "./lib/db/schema.ts";
import { EMAIL_FROM_ADDRESS, EMAIL_FROM_NAME } from "./lib/email-config.ts";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

const r2PublicUrl = (process.env.NEXT_PUBLIC_R2_PUBLIC_URL ?? "").replace(
  /\/+$/,
  ""
);
const r2AccountId = process.env.R2_ACCOUNT_ID;
const r2AccessKeyId = process.env.R2_ACCESS_KEY_ID;
const r2SecretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
const r2Bucket = process.env.R2_BUCKET_NAME;
// `PAYLOAD_DISABLE_R2=true` keeps uploads on local disk for offline development.
const r2Enabled =
  process.env.PAYLOAD_DISABLE_R2 !== "true" &&
  Boolean(
    r2AccountId &&
      r2AccessKeyId &&
      r2SecretAccessKey &&
      r2Bucket &&
      r2PublicUrl
  );
const r2Endpoint = r2AccountId
  ? `https://${r2AccountId}.r2.cloudflarestorage.com`
  : undefined;

// The app's Drizzle tables are built with the root drizzle-orm instance, while
// Payload's adapter bundles its own copy. The table objects are runtime
// compatible, so cast them to Payload's schema table type.
const existingTables = {
  user: appSchema.user,
  session: appSchema.session,
  account: appSchema.account,
  verification: appSchema.verification,
  car_makes: appSchema.carMakes,
  dealerships: appSchema.dealerships,
  cars: appSchema.cars,
  car_images: appSchema.carImages,
  car_features: appSchema.carFeatures,
  car_videos: appSchema.carVideos,
  car_listings: appSchema.carListings,
  inquiries: appSchema.inquiries,
  reviews: appSchema.reviews,
  staff_invitations: appSchema.staffInvitations,
} as unknown as Record<string, SQLiteTable>;

export default buildConfig({
  admin: {
    user: CmsUsers.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [CmsUsers, Media, Articles],
  editor: lexicalEditor(),
  email: resendAdapter({
    apiKey: process.env.RESEND_API_KEY || "",
    defaultFromAddress: EMAIL_FROM_ADDRESS,
    defaultFromName: EMAIL_FROM_NAME,
  }),
  secret: process.env.PAYLOAD_SECRET || "",
  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts"),
  },
  db: sqliteAdapter({
    client: {
      url: process.env.TURSO_DATABASE_URL ?? "file:local.db",
      authToken: process.env.TURSO_AUTH_TOKEN,
    },
    // Schema changes are applied through Payload migrations (`cms:migrate`).
    push: false,
    // Keep the existing Drizzle tables (Better Auth, cars, dealerships, etc.)
    // in Payload's schema so migrations never try to drop them.
    beforeSchemaInit: [
      ({ schema }) => ({
        ...schema,
        tables: {
          ...schema.tables,
          ...existingTables,
        },
      }),
    ],
  }),
  sharp,
  plugins: [
    s3Storage({
      enabled: r2Enabled,
      collections: {
        media: {
          prefix: "cms-media",
          disablePayloadAccessControl: true,
          generateFileURL: ({ filename: file, prefix }) => {
            const key = prefix ? `${prefix}/${file}` : file;
            return r2PublicUrl ? `${r2PublicUrl}/${key}` : `/${key}`;
          },
        },
      },
      bucket: r2Bucket ?? "",
      config: {
        endpoint: r2Endpoint,
        region: "auto",
        forcePathStyle: true,
        credentials: {
          accessKeyId: r2AccessKeyId ?? "",
          secretAccessKey: r2SecretAccessKey ?? "",
        },
      },
    }),
  ],
});

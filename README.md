# Simukuza Automotive

Next.js 16 car marketplace with:

- **Rendering:** [Cache Components](https://nextjs.org/docs/app/api-reference/config/next-config-js/cacheComponents) with prerendered static shells and streamed server components behind `Suspense` fallbacks
- **Database:** [Turso](https://turso.tech) (libSQL) via [Drizzle ORM](https://orm.drizzle.team)
- **Authentication:** [Better Auth](https://www.better-auth.com) (email + password, password reset)
- **Content:** [Payload CMS](https://payloadcms.com) at `/admin` for News, Reviews and Car Help & Advice articles
- **Email:** [Resend](https://resend.com) with [React Email](https://react.email) templates, used by both Better Auth and Payload CMS
- **File storage:** [Cloudflare R2](https://developers.cloudflare.com/r2/) via the S3-compatible API

## Getting started

### 1. Install dependencies

```bash
pnpm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and fill in the values:

```bash
cp .env.example .env.local
```

| Variable | Description |
| --- | --- |
| `TURSO_DATABASE_URL` | Turso database URL (`libsql://...`). Use `file:local.db` for local development. |
| `TURSO_AUTH_TOKEN` | Turso database token (not needed for a local file). |
| `PAYLOAD_SECRET` | Random secret for Payload CMS (`openssl rand -base64 32`). |
| `BETTER_AUTH_SECRET` | Random 32+ character secret (`openssl rand -base64 32`). |
| `BETTER_AUTH_URL` | Public base URL of the app (e.g. `http://localhost:3000`). |
| `NEXT_PUBLIC_SITE_URL` | Public site URL used in password reset emails. |
| `R2_ACCOUNT_ID` | Cloudflare account ID. |
| `R2_ACCESS_KEY_ID` | R2 API token access key ID. |
| `R2_SECRET_ACCESS_KEY` | R2 API token secret access key. |
| `R2_BUCKET_NAME` | Name of the R2 bucket used for car images/documents. |
| `NEXT_PUBLIC_R2_PUBLIC_URL` | Public base URL of the bucket (r2.dev URL or custom domain), without a trailing slash. |
| `RESEND_API_KEY` | Resend API key used by Better Auth password resets and the Payload CMS email adapter. Required for sending emails. |
| `EMAIL_FROM` | Sender header for Better Auth emails. Defaults to `Simukuza <info@simukuza.co.zw>`. |
| `EMAIL_FROM_NAME` | Optional. Payload sender name. Defaults to `Simukuza`. |
| `EMAIL_FROM_ADDRESS` | Optional. Payload sender address. Defaults to `info@simukuza.co.zw`. |
| `NEXT_PUBLIC_GOGLE_MAPS_API_KEY` | Google Maps embed key for the contact page. |

### 3. Set up the database

Create a Turso database and get its URL and token:

```bash
turso db create simukuza
turso db show simukuza --url
turso db tokens create simukuza
```

Generate and apply migrations:

```bash
pnpm db:generate   # generate SQL migrations from lib/db/schema.ts into ./drizzle
pnpm db:migrate    # apply migrations to TURSO_DATABASE_URL
```

For quick local prototyping with `TURSO_DATABASE_URL=file:local.db`, you can use
`pnpm db:push` instead of generating and applying migrations. Because Payload
shares this database, prefer Drizzle migrations (`db:migrate`) over `db:push`
for any database that already contains Payload tables — Drizzle's push can try
to drop tables it does not know about.

You may want to seed the `car_makes` table with makes (e.g. Toyota, Honda,
Nissan, Mazda, Volkswagen) before creating cars in the dashboard.

### 4. Run the app

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Set up Payload CMS

Payload shares the same Turso database as the rest of the app, so its tables
are created by the Payload migration in `./migrations` (already included):

```bash
pnpm cms:migrate          # apply Payload migrations to TURSO_DATABASE_URL
pnpm cms:seed             # optional: seed the existing sample articles
```

Then visit [http://localhost:3000/admin](http://localhost:3000/admin) and
create your first CMS user. See [Content management (Payload CMS)](#content-management-payload-cms)
for details.

## Cloudflare R2 setup

1. Create an R2 bucket (e.g. `simukuza-media`).
2. Enable public access (r2.dev subdomain) or connect a custom domain, and copy
   the public base URL into `NEXT_PUBLIC_R2_PUBLIC_URL`.
3. Create an R2 API token with Object Read & Write permission for the bucket
   and set `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` and
   `R2_BUCKET_NAME`.
4. The bucket hostname is automatically added to `next.config.mjs` image
   `remotePatterns`.

Uploads go through Server Actions and are stored under
`car_images/<carId>/<uuid>.<ext>`; the database stores the object key and
public URLs are built with `getPublicImageUrl()` in `lib/storage.ts`.

Payload CMS media uploads use the same R2 bucket through
`@payloadcms/storage-s3` (S3-compatible API) under the `cms-media/` prefix, and
are served from `NEXT_PUBLIC_R2_PUBLIC_URL`. Payload's sharp image sizes
(`thumbnail`, `card`, `hero`) are generated and uploaded alongside each image.
To work offline without R2, set `PAYLOAD_DISABLE_R2=true` and Payload will store
local uploads in `./media` (gitignored).

## Content management (Payload CMS)

The News & Reviews and Car Help & Advice sections on the home page,
`/services/ratings` and `/articles/[slug]` are powered by Payload, running inside
the same Next.js app at `/admin` and backed by the same Turso database.

Payload's own tables (`cms_users`, `cms_users_sessions`, `media`, `articles`,
`_articles_v`, `payload_*`) live alongside the existing Drizzle tables. The
existing tables are registered in `payload.config.ts` via `beforeSchemaInit` so
Payload never drops them. The Payload migration in `./migrations` only creates
Payload's tables and does **not** touch the Better Auth or car tables.

### Users: Payload admin vs Better Auth

Payload admin users are stored in their own `cms_users` table and are separate
from the Better Auth `user` table used by the dealership dashboard. Keeping them
separate avoids schema conflicts (the Better Auth `user` table has no password
hash column — credentials live in `account`) and keeps customer/dealership
accounts isolated from CMS editors. Both use the same Turso database.

### Collections

- **CMS Users** (`cms-users`) — Payload admin authentication.
- **Media** (`media`) — image uploads stored in Cloudflare R2.
- **Articles** (`articles`) — draft-enabled collection with `title`, `slug`
  (auto-generated), `category` (`news`, `review`, `guide`), `publishedAt`,
  `author`, `excerpt`, `coverImage` and rich-text `content`.

Published article queries are cached with the `articles` cache tag and
invalidated by Payload `afterChange`/`afterDelete` hooks (`revalidateTag`).

### Payload email

Payload sends auth emails (password resets, account emails, etc.) through
Resend using `@payloadcms/email-resend` configured in `payload.config.ts` with
`RESEND_API_KEY` and a default sender of `Simukuza <info@simukuza.co.zw>`.
Make sure the `simukuza.co.zw` domain is verified in Resend before sending.

Better Auth password reset emails use the same Resend API key and a React Email
template at `emails/reset-password-email.tsx` via `lib/email.ts`. Preview the
templates locally with `pnpm email:dev`.

### Commands

```bash
pnpm cms:migrate              # apply Payload migrations to TURSO_DATABASE_URL
pnpm cms:migrate:status       # show applied Payload migrations
pnpm cms:migrate:create name  # create a new Payload migration
pnpm cms:generate-types       # regenerate payload-types.ts
pnpm cms:generate-importmap   # regenerate the admin import map
pnpm cms:seed                 # seed sample articles/media (skips if any exist)
```

> Note: the Payload CLI commands use `--disable-transpile` with native Node.js
> TypeScript stripping so they work on Node 26.1, where Payload's bundled `tsx`
> currently has a loader conflict. Keep relative imports in `payload.config.ts`,
> `lib/cms/collections/*` and `scripts/*` using explicit `.ts` extensions.

## Rendering model

`cacheComponents` and `partialPrefetching` are enabled in `next.config.mjs`.
Layouts and pages stay synchronous so their chrome prunes into the static
shell, while async Server Components fetch their own data inside `Suspense`
boundaries with colocated skeleton fallbacks. Fetchers call `await connection()`
before querying Turso so database reads run per request and stream in rather
than being baked into the build output. Session-dependent UI (the marketing
header and dashboard auth gate) also streams behind `Suspense`.

## Project structure

```text
app/
  api/auth/[...all]/route.ts  # Better Auth route handler
  (frontend)/
    layout.tsx                # Root layout for the app (fonts, globals.css, metadata)
    (marketing)/              # Public site + login/sign-up/reset-password
    (dashboard)/              # Authenticated dashboard
  (payload)/
    layout.tsx                # Payload root layout
    admin/[[...segments]]/    # Payload admin panel
    api/[...slug]/            # Payload REST API
    api/graphql/              # Payload GraphQL API
actions/                      # Server Actions (auth, cars, uploads, etc.)
lib/
  auth.ts                     # Better Auth server config
  auth-client.ts              # Better Auth React client
  auth-server.ts              # getSession()/getCurrentUser() helpers
  cms/
    articles.ts               # Cached Payload article queries
    media.ts                  # Payload media URL helpers
    revalidate.ts             # Cache tag revalidation helper
    collections/              # Payload collections (Articles, Media, CmsUsers)
  db/
    index.ts                  # Drizzle + libSQL client
    schema.ts                 # Better Auth + application tables
  fetchers/                   # Read queries used by Server Components
  r2.ts                       # R2 S3 client (upload/delete)
  storage.ts                  # Public media URL helper
  email-config.ts             # Shared email sender defaults (info@simukuza.co.zw)
  email.ts                    # Password reset email via Resend + React Email
emails/
  reset-password-email.tsx    # React Email password reset template
drizzle/                      # Generated Drizzle SQL migrations
migrations/                   # Generated Payload migrations
scripts/seed-cms.ts           # Optional CMS seed script
payload.config.ts             # Payload config (Turso + R2)
payload-types.ts              # Generated Payload TypeScript types
proxy.ts                      # Next.js 16 proxy (dashboard route protection)
```

## Scripts

| Script | Purpose |
| --- | --- |
| `pnpm dev` | Start the development server (Turbopack). |
| `pnpm build` | Production build. |
| `pnpm start` | Start the production server. |
| `pnpm lint` | Run ESLint directly (Next.js 16 removed `next lint`). |
| `pnpm db:generate` | Generate Drizzle SQL migrations. |
| `pnpm db:migrate` | Apply migrations to Turso. |
| `pnpm db:push` | Push the schema directly (prototyping/local). |
| `pnpm db:studio` | Open Drizzle Studio. |
| `pnpm auth:generate` | Regenerate Better Auth schema definitions. |
| `pnpm cms:migrate` | Apply Payload migrations to Turso. |
| `pnpm cms:migrate:create` | Create a new Payload migration from config changes. |
| `pnpm cms:migrate:status` | Show Payload migration status. |
| `pnpm cms:generate-types` | Regenerate `payload-types.ts`. |
| `pnpm cms:generate-importmap` | Regenerate the Payload admin import map. |
| `pnpm cms:seed` | Seed sample articles and media (skips if articles exist). |
| `pnpm email:dev` | Preview React Email templates locally. |

## Migrating existing Supabase data

Authentication users cannot be moved directly because Better Auth stores
passwords differently from Supabase Auth. Existing users should be re-created
via sign-up or password reset (or migrated with a custom Better Auth password
verify/hash adapter). After users exist:

1. Export `car_makes`, `cars`, `car_images`, `car_features`, `car_videos`,
   `car_listings`, `dealerships`, `inquiries` and `reviews` from Supabase.
2. Mapping IDs: `cars.user_id` and `dealerships.profile_id` must reference the
   new Better Auth `user.id` values. `profiles` is no longer required because
   Better Auth stores the user's name directly on the `user` table.
3. Copy objects from the Supabase `car_images` storage bucket to R2, keeping or
   updating `car_images.image_url` so it matches the R2 object key. For legacy
   files, either copy them to the same key or copy to `car_images/legacy/<name>`
   and update `image_url` in the database.
4. Import the rows into Turso (`turso db shell simukuza` or the libSQL client).

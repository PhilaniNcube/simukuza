import { relations, sql } from "drizzle-orm";
import {
  integer,
  real,
  sqliteTable,
  text,
  index,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

/* -------------------------------------------------------------------------- */
/*                            Better Auth tables                              */
/* -------------------------------------------------------------------------- */

export const user = sqliteTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "boolean" })
    .default(false)
    .notNull(),
  image: text("image"),
  role: text("role").default("buyer").notNull(),
  banned: integer("banned", { mode: "boolean" }).default(false).notNull(),
  banReason: text("ban_reason"),
  banExpires: integer("ban_expires", { mode: "timestamp_ms" }),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
    .notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
    .$onUpdate(() => new Date())
    .notNull(),
});

export const session = sqliteTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
    token: text("token").notNull().unique(),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .$onUpdate(() => new Date())
      .notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    impersonatedBy: text("impersonated_by"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("session_userId_idx").on(table.userId)]
);

export const account = sqliteTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: integer("access_token_expires_at", {
      mode: "timestamp_ms",
    }),
    refreshTokenExpiresAt: integer("refresh_token_expires_at", {
      mode: "timestamp_ms",
    }),
    scope: text("scope"),
    password: text("password"),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("account_userId_idx").on(table.userId)]
);

export const verification = sqliteTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)]
);

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
  cars: many(cars),
  dealerships: many(dealerships),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, {
    fields: [session.userId],
    references: [user.id],
  }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, {
    fields: [account.userId],
    references: [user.id],
  }),
}));

/* -------------------------------------------------------------------------- */
/*                              Application tables                            */
/* -------------------------------------------------------------------------- */

export const carMakes = sqliteTable("car_makes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull().unique(),
});

export const dealerships = sqliteTable(
  "dealerships",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    profile_id: text("profile_id").references(() => user.id, {
      onDelete: "set null",
    }),
    name: text("name").notNull(),
    email: text("email").notNull(),
    contact_number: text("contact_number"),
    location: text("location"),
    status: text("status").default("pending").notNull(),
    verified_by: text("verified_by").references(() => user.id, {
      onDelete: "set null",
    }),
    verified_at: text("verified_at"),
    created_at: text("created_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
    updated_at: text("updated_at"),
  },
  (table) => [uniqueIndex("dealerships_profile_id_unique").on(table.profile_id)]
);

export const cars = sqliteTable(
  "cars",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    user_id: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    make: text("make").notNull(),
    model: text("model").notNull(),
    year: integer("year").notNull(),
    price: real("price").notNull(),
    mileage: real("mileage").notNull(),
    description: text("description").notNull(),
    sold: integer("sold", { mode: "boolean" }).default(false).notNull(),
    condition: text("condition").notNull(),
    capacity: real("capacity").notNull(),
    transmission: text("transmission").notNull(),
    engine_type: text("engine_type").notNull(),
    dealership_id: integer("dealership_id").references(() => dealerships.id, {
      onDelete: "set null",
    }),
    image_url: text("image_url"),
    listing_status: text("listing_status").default("published").notNull(),
    rejection_reason: text("rejection_reason"),
    reviewed_by: text("reviewed_by").references(() => user.id, {
      onDelete: "set null",
    }),
    reviewed_at: text("reviewed_at"),
    created_at: text("created_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
    updated_at: text("updated_at"),
  },
  (table) => [
    index("cars_user_id_idx").on(table.user_id),
    index("cars_condition_idx").on(table.condition),
    index("cars_listing_status_idx").on(table.listing_status),
  ]
);

export const carImages = sqliteTable(
  "car_images",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    car_id: integer("car_id")
      .notNull()
      .references(() => cars.id, { onDelete: "cascade" }),
    image_url: text("image_url").notNull(),
  },
  (table) => [index("car_images_car_id_idx").on(table.car_id)]
);

export const carFeatures = sqliteTable(
  "car_features",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    car_id: integer("car_id")
      .notNull()
      .references(() => cars.id, { onDelete: "cascade" }),
    feature: text("feature").notNull(),
  },
  (table) => [index("car_features_car_id_idx").on(table.car_id)]
);

export const carVideos = sqliteTable("car_videos", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  car_id: integer("car_id")
    .notNull()
    .references(() => cars.id, { onDelete: "cascade" }),
  video_url: text("video_url"),
});

export const carListings = sqliteTable("car_listings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  car_id: integer("car_id")
    .notNull()
    .references(() => cars.id, { onDelete: "cascade" }),
  status: text("status").notNull(),
  listed_at: text("listed_at"),
  updated_at: text("updated_at"),
});

export const inquiries = sqliteTable("inquiries", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  car_id: integer("car_id")
    .notNull()
    .references(() => cars.id, { onDelete: "cascade" }),
  user_id: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  message: text("message").notNull(),
  created_at: text("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

export const reviews = sqliteTable("reviews", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  car_id: integer("car_id")
    .notNull()
    .references(() => cars.id, { onDelete: "cascade" }),
  user_id: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  rating: integer("rating"),
  comment: text("comment"),
  created_at: text("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

export const staffInvitations = sqliteTable(
  "staff_invitations",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull(),
    token_hash: text("token_hash").notNull().unique(),
    role: text("role").default("staff").notNull(),
    invited_by: text("invited_by")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    status: text("status").default("pending").notNull(),
    expires_at: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
    accepted_at: integer("accepted_at", { mode: "timestamp_ms" }),
    created_at: integer("created_at", { mode: "timestamp_ms" })
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .notNull(),
  },
  (table) => [
    index("staff_invitations_email_idx").on(table.email),
    index("staff_invitations_status_idx").on(table.status),
  ]
);

export const carsRelations = relations(cars, ({ one, many }) => ({
  owner: one(user, {
    fields: [cars.user_id],
    references: [user.id],
  }),
  dealership: one(dealerships, {
    fields: [cars.dealership_id],
    references: [dealerships.id],
  }),
  images: many(carImages),
  features: many(carFeatures),
  videos: many(carVideos),
  listings: many(carListings),
}));

export const carImagesRelations = relations(carImages, ({ one }) => ({
  car: one(cars, {
    fields: [carImages.car_id],
    references: [cars.id],
  }),
}));

export const carFeaturesRelations = relations(carFeatures, ({ one }) => ({
  car: one(cars, {
    fields: [carFeatures.car_id],
    references: [cars.id],
  }),
}));

export const dealershipsRelations = relations(dealerships, ({ one, many }) => ({
  owner: one(user, {
    fields: [dealerships.profile_id],
    references: [user.id],
  }),
  cars: many(cars),
}));

/* -------------------------------------------------------------------------- */
/*                                Inferred types                              */
/* -------------------------------------------------------------------------- */

export type User = typeof user.$inferSelect;
export type Car = typeof cars.$inferSelect;
export type CarInsert = typeof cars.$inferInsert;
export type CarImage = typeof carImages.$inferSelect;
export type CarFeature = typeof carFeatures.$inferSelect;
export type CarMake = typeof carMakes.$inferSelect;
export type Dealership = typeof dealerships.$inferSelect;
export type StaffInvitation = typeof staffInvitations.$inferSelect;

export type CarWithImages = Car & {
  car_images: { image_url: string }[];
  car_features: { feature: string }[];
};

export type CarDetails = Car & {
  images: string[];
  features: string[];
};

import type { CollectionConfig } from "payload";

/**
 * Payload admin users live in their own table (`cms_users`) so they never
 * collide with the Better Auth `user` table used by the dealership dashboard.
 */
export const CmsUsers: CollectionConfig = {
  slug: "cms-users",
  dbName: "cms_users",
  labels: {
    singular: "CMS User",
    plural: "CMS Users",
  },
  admin: {
    useAsTitle: "email",
    defaultColumns: ["name", "email", "updatedAt"],
  },
  auth: true,
  fields: [
    {
      name: "name",
      type: "text",
    },
  ],
};

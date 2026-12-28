import { randomBytes, randomUUID } from "crypto";
import { createClient } from "@libsql/client";
import { hashPassword } from "better-auth/crypto";
import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "../lib/db/schema.ts";

const OWNER_EMAIL = "ncbphi001@gmail.com";

async function main() {
  const url = process.env.TURSO_DATABASE_URL ?? "file:local.db";
  const authToken = process.env.TURSO_AUTH_TOKEN;

  const client = createClient({ url, authToken });
  const db = drizzle(client, { schema });

  const [existingUser] = await db
    .select()
    .from(schema.user)
    .where(sql`lower(${schema.user.email}) = ${OWNER_EMAIL}`)
    .limit(1);

  if (existingUser) {
    await db
      .update(schema.user)
      .set({
        role: "owner",
        emailVerified: true,
        banned: false,
        banReason: null,
        banExpires: null,
        updatedAt: new Date(),
      })
      .where(eq(schema.user.id, existingUser.id));

    console.info(
      `Updated existing user "${existingUser.email}" (${existingUser.id}) to role "owner". Existing password was preserved.`
    );
    client.close();
    return;
  }

  const suppliedPassword = process.env.OWNER_SEED_PASSWORD?.trim();
  const generatedPassword = randomBytes(14).toString("base64url").slice(0, 18);
  const password = suppliedPassword || generatedPassword;
  const passwordHash = await hashPassword(password);
  const userId = randomUUID();
  const now = new Date();
  const ownerName = process.env.OWNER_SEED_NAME?.trim() || "Simukuza Owner";

  await db.insert(schema.user).values({
    id: userId,
    name: ownerName,
    email: OWNER_EMAIL,
    emailVerified: true,
    role: "owner",
    banned: false,
    createdAt: now,
    updatedAt: now,
  });

  await db.insert(schema.account).values({
    id: randomUUID(),
    accountId: userId,
    providerId: "credential",
    userId,
    password: passwordHash,
    createdAt: now,
    updatedAt: now,
  });

  console.info(`Seeded owner account for "${OWNER_EMAIL}" (${userId}).`);
  if (!suppliedPassword) {
    console.info(`Generated initial password (save this now): ${password}`);
    console.info(
      "You can change it anytime via /forgot-password once email is configured."
    );
  } else {
    console.info("Password was set from OWNER_SEED_PASSWORD.");
  }

  client.close();
}

main().catch((error) => {
  console.error("Failed to seed owner account:", error);
  process.exit(1);
});

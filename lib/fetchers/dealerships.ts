import "server-only";

import { eq } from "drizzle-orm";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { dealerships } from "@/lib/db/schema";
import { getSession } from "@/lib/auth-server";

export async function getMyDealership() {
  await connection();

  try {
    const session = await getSession();

    if (!session) {
      return null;
    }

    const [dealership] = await db
      .select()
      .from(dealerships)
      .where(eq(dealerships.profile_id, session.user.id))
      .limit(1);

    return dealership ?? null;
  } catch (error) {
    unstable_rethrow(error);
    console.error("Failed to fetch dealership:", error);
    return null;
  }
}

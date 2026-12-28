import { eq } from "drizzle-orm";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { carFeatures } from "@/lib/db/schema";

export async function getCarFeatures(car_id: number) {
  if (!Number.isFinite(car_id)) {
    return [];
  }

  await connection();

  try {
    return await db
      .select()
      .from(carFeatures)
      .where(eq(carFeatures.car_id, car_id));
  } catch (error) {
    unstable_rethrow(error);
    console.error("Failed to fetch car features:", error);
    return [];
  }
}

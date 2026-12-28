import { asc } from "drizzle-orm";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { carMakes } from "@/lib/db/schema";

export async function getMakes() {
  await connection();

  try {
    return await db.select().from(carMakes).orderBy(asc(carMakes.name));
  } catch (error) {
    unstable_rethrow(error);
    console.error("Failed to fetch car makes:", error);
    return [];
  }
}

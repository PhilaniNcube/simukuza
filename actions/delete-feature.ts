"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { carFeatures } from "@/lib/db/schema";
import { getSession } from "@/lib/auth-server";

export async function deleteFeature(car_id: number, car_feature_id: number) {
  const session = await getSession();

  if (!session) {
    return {
      status: 401,
      error: "Unauthorized",
      message: "You must be logged in to delete a feature",
    };
  }

  try {
    const [data] = await db
      .delete(carFeatures)
      .where(eq(carFeatures.id, car_feature_id))
      .returning();

    revalidatePath(`/dashboard/cars/${car_id}`);

    return {
      status: 200,
      data,
      message: "Feature deleted successfully",
    };
  } catch (error) {
    console.error("Delete feature error:", error);

    return {
      status: 500,
      error: "Database error",
      message: "An error occurred while trying to delete a feature",
    };
  }
}

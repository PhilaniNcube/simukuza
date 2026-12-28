"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getSession, getSessionRole } from "@/lib/auth-server";
import { db } from "@/lib/db";
import { carFeatures, cars } from "@/lib/db/schema";
import { hasPermission } from "@/lib/permissions";

export async function deleteFeature(car_id: number, car_feature_id: number) {
  const session = await getSession();

  if (!session) {
    return {
      status: 401,
      error: "Unauthorized",
      message: "You must be logged in to delete a feature",
    };
  }

  const role = getSessionRole(session);
  const canUpdateAny = hasPermission(role, { car: ["update:any"] });
  const canUpdateOwn = hasPermission(role, { car: ["update:own"] });

  if (!canUpdateAny && !canUpdateOwn) {
    return {
      status: 403,
      error: "Forbidden",
      message: "You do not have permission to edit this car",
    };
  }

  try {
    const [car] = await db
      .select({ id: cars.id })
      .from(cars)
      .where(
        canUpdateAny
          ? eq(cars.id, car_id)
          : and(eq(cars.id, car_id), eq(cars.user_id, session.user.id))
      )
      .limit(1);

    if (!car) {
      return {
        status: 404,
        error: "Not found",
        message: "Car not found or you do not have permission to edit it",
      };
    }

    const [data] = await db
      .delete(carFeatures)
      .where(
        and(eq(carFeatures.id, car_feature_id), eq(carFeatures.car_id, car_id))
      )
      .returning();

    revalidatePath(`/dashboard/cars/${car_id}`);
    revalidatePath(`/staff/cars/${car_id}`);
    revalidatePath(`/cars/${car_id}`);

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

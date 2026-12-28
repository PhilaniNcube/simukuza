"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getSession, getSessionRole } from "@/lib/auth-server";
import { db } from "@/lib/db";
import { carImages, cars } from "@/lib/db/schema";
import { hasPermission } from "@/lib/permissions";
import { deleteObject } from "@/lib/r2";

export async function deleteImage(car_id: number, image_url: string) {
  const session = await getSession();

  if (!session) {
    return {
      status: 401,
      message: "You must be logged in to delete images",
    };
  }

  const role = getSessionRole(session);
  const canUpdateAny = hasPermission(role, { car: ["update:any"] });
  const canUpdateOwn = hasPermission(role, { car: ["update:own"] });

  if (!canUpdateAny && !canUpdateOwn) {
    return {
      status: 403,
      message: "You do not have permission to delete images for this car",
    };
  }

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
      message: "Car not found",
    };
  }

  try {
    const [data] = await db
      .delete(carImages)
      .where(
        and(eq(carImages.car_id, car_id), eq(carImages.image_url, image_url))
      )
      .returning();

    // Legacy rows may contain absolute URLs; only delete object keys that
    // belong to our R2 bucket.
    if (!/^https?:\/\//i.test(image_url)) {
      await deleteObject(image_url).catch((error) => {
        console.error("Failed to delete object from R2:", error);
      });
    }

    revalidatePath(`/dashboard/cars/${car_id}`);
    revalidatePath(`/staff/cars/${car_id}`);
    revalidatePath(`/cars/${car_id}`);

    return {
      status: 200,
      data,
    };
  } catch (error) {
    console.error("Delete image error:", error);

    return {
      status: 500,
      message:
        error instanceof Error ? error.message : "Failed to delete image",
    };
  }
}

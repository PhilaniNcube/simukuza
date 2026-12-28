"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getSession, getSessionRole } from "@/lib/auth-server";
import { db } from "@/lib/db";
import { carFeatures, cars } from "@/lib/db/schema";
import { hasPermission } from "@/lib/permissions";
import { newCarFeatureSchema } from "@/utils/types";

export async function addFeature(prevState: unknown, formData: FormData) {
  const validatedFields = newCarFeatureSchema.safeParse({
    car_id: formData.get("car_id"),
    feature: formData.get("feature"),
  });

  if (!validatedFields.success) {
    return {
      status: 400,
      errors: validatedFields.error.flatten().fieldErrors,
      data: undefined,
      message: "Invalid fields",
    };
  }

  const session = await getSession();

  if (!session) {
    return {
      status: 401,
      errors: undefined,
      data: undefined,
      message: "You must be logged in to add a feature",
    };
  }

  const role = getSessionRole(session);
  const canUpdateAny = hasPermission(role, { car: ["update:any"] });
  const canUpdateOwn = hasPermission(role, { car: ["update:own"] });

  if (!canUpdateAny && !canUpdateOwn) {
    return {
      status: 403,
      errors: undefined,
      data: undefined,
      message: "You do not have permission to edit this car",
    };
  }

  const { car_id, feature } = validatedFields.data;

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
        errors: undefined,
        data: undefined,
        message: "Car not found or you do not have permission to edit it",
      };
    }

    const [data] = await db
      .insert(carFeatures)
      .values({
        car_id,
        feature,
      })
      .returning();

    revalidatePath(`/dashboard/cars/${car_id}`);
    revalidatePath(`/staff/cars/${car_id}`);
    revalidatePath(`/cars/${car_id}`);

    return {
      status: 200,
      errors: undefined,
      data,
      message: "Feature added successfully",
    };
  } catch (error) {
    console.error("Add feature error:", error);

    return {
      status: 500,
      errors: undefined,
      data: undefined,
      message:
        error instanceof Error
          ? error.message
          : "An error occurred while adding the feature",
    };
  }
}

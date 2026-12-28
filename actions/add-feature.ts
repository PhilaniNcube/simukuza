"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { carFeatures } from "@/lib/db/schema";
import { getSession } from "@/lib/auth-server";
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

  const { car_id, feature } = validatedFields.data;

  try {
    const [data] = await db
      .insert(carFeatures)
      .values({
        car_id,
        feature,
      })
      .returning();

    revalidatePath(`/dashboard/cars/${car_id}`);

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

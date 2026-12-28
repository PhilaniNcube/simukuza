"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { cars } from "@/lib/db/schema";
import { getSession } from "@/lib/auth-server";
import { updateCarSchema } from "@/utils/types";

export async function updateCar(prevState: unknown, formData: FormData) {
  const validatedFields = updateCarSchema.safeParse({
    make: formData.get("make"),
    model: formData.get("model"),
    year: formData.get("year"),
    mileage: formData.get("mileage"),
    price: formData.get("price"),
    description: formData.get("description"),
    id: formData.get("id"),
    transmission: formData.get("transmission"),
    engine_type: formData.get("engine_type"),
    capacity: formData.get("capacity"),
    condition: formData.get("condition"),
  });

  if (!validatedFields.success) {
    return {
      status: 400,
      errors: validatedFields.error.flatten().fieldErrors,
      message: "Invalid fields",
    };
  }

  const session = await getSession();

  if (!session) {
    return {
      status: 401,
      errors: undefined,
      message: "You must be logged in to update a car",
    };
  }

  try {
    const [data] = await db
      .update(cars)
      .set({
        make: validatedFields.data.make,
        model: validatedFields.data.model,
        year: validatedFields.data.year,
        mileage: validatedFields.data.mileage,
        price: validatedFields.data.price,
        description: validatedFields.data.description,
        transmission: validatedFields.data.transmission,
        engine_type: validatedFields.data.engine_type,
        capacity: validatedFields.data.capacity,
        condition: validatedFields.data.condition,
        updated_at: new Date().toISOString(),
      })
      .where(
        and(
          eq(cars.id, validatedFields.data.id),
          eq(cars.user_id, session.user.id)
        )
      )
      .returning();

    if (!data) {
      return {
        status: 404,
        errors: undefined,
        message: "Car not found or you do not have permission to update it",
      };
    }

    revalidatePath(`/dashboard/cars/${data.id}`, "page");
    revalidatePath("/dashboard/cars");
    revalidatePath("/cars");

    return {
      status: 200,
      errors: undefined,
      data,
      message: "Car updated successfully",
    };
  } catch (error) {
    console.error("Update car error:", error);

    return {
      status: 500,
      errors: undefined,
      message:
        error instanceof Error
          ? error.message
          : "An error occurred while updating the car",
    };
  }
}

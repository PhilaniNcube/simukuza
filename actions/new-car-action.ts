"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { cars } from "@/lib/db/schema";
import { getSession } from "@/lib/auth-server";
import { newCarSchema } from "@/utils/types";

export async function addCar(prevState: unknown, formData: FormData) {
  const validatedFields = newCarSchema.safeParse({
    make: formData.get("make"),
    model: formData.get("model"),
    year: formData.get("year"),
    mileage: formData.get("mileage"),
    price: formData.get("price"),
    description: formData.get("description"),
    transmission: formData.get("transmission"),
    engine_type: formData.get("engine_type"),
    capacity: formData.get("capacity"),
    condition: formData.get("condition"),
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
      message: "You must be logged in to add a car",
    };
  }

  try {
    const [data] = await db
      .insert(cars)
      .values({
        make: validatedFields.data.make,
        model: validatedFields.data.model,
        year: validatedFields.data.year,
        mileage: validatedFields.data.mileage,
        price: validatedFields.data.price,
        description: validatedFields.data.description,
        user_id: session.user.id,
        transmission: validatedFields.data.transmission,
        engine_type: validatedFields.data.engine_type,
        capacity: validatedFields.data.capacity,
        condition: validatedFields.data.condition,
      })
      .returning();

    revalidatePath("/dashboard/cars");
    revalidatePath("/cars");

    return {
      status: 200,
      errors: undefined,
      data,
      message: "Car added successfully",
    };
  } catch (error) {
    console.error("Add car error:", error);

    return {
      status: 500,
      errors: undefined,
      data: undefined,
      message:
        error instanceof Error
          ? error.message
          : "An error occurred while trying to add a new car",
    };
  }
}

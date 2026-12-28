"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getSession, getSessionRole } from "@/lib/auth-server";
import { db } from "@/lib/db";
import { cars } from "@/lib/db/schema";
import { hasPermission } from "@/lib/permissions";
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

  const role = getSessionRole(session);
  const canUpdateAny = hasPermission(role, { car: ["update:any"] });
  const canUpdateOwn = hasPermission(role, { car: ["update:own"] });

  if (!canUpdateAny && !canUpdateOwn) {
    return {
      status: 403,
      errors: undefined,
      message: "You do not have permission to update cars",
    };
  }

  try {
    const whereClause = canUpdateAny
      ? eq(cars.id, validatedFields.data.id)
      : and(
          eq(cars.id, validatedFields.data.id),
          eq(cars.user_id, session.user.id)
        );

    // Note: listing_status is intentionally untouched so seller edits to
    // already-published listings stay live.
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
      .where(whereClause)
      .returning();

    if (!data) {
      return {
        status: 404,
        errors: undefined,
        message: "Car not found or you do not have permission to update it",
      };
    }

    revalidatePath(`/dashboard/cars/${data.id}`, "page");
    revalidatePath(`/staff/cars/${data.id}`, "page");
    revalidatePath("/dashboard/cars");
    revalidatePath("/staff/cars");
    revalidatePath("/cars");
    revalidatePath(`/cars/${data.id}`);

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

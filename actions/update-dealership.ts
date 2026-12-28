"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { dealerships } from "@/lib/db/schema";
import { getSession } from "@/lib/auth-server";
import { updateDealershipSchema } from "@/utils/types";

export async function updateDealership(prevState: unknown, formData: FormData) {
  const validatedFields = updateDealershipSchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name"),
    contact_number: formData.get("contact_number"),
    email: formData.get("email"),
    location: formData.get("location"),
  });

  if (!validatedFields.success) {
    return {
      fieldErrors: validatedFields.error.flatten().fieldErrors,
      errors: undefined,
      success: false,
    };
  }

  const session = await getSession();

  if (!session) {
    return {
      fieldErrors: undefined,
      errors: { general: "You must be logged in to update a dealership" },
      success: false,
    };
  }

  try {
    const [data] = await db
      .update(dealerships)
      .set({
        name: validatedFields.data.name,
        contact_number: validatedFields.data.contact_number,
        email: validatedFields.data.email,
        location: validatedFields.data.location,
        updated_at: new Date().toISOString(),
      })
      .where(
        and(
          eq(dealerships.id, validatedFields.data.id),
          eq(dealerships.profile_id, session.user.id)
        )
      )
      .returning();

    if (!data) {
      return {
        fieldErrors: undefined,
        errors: {
          general:
            "Dealership not found or you do not have permission to update it",
        },
        success: false,
      };
    }

    revalidatePath("/dashboard/dealership");

    return {
      fieldErrors: undefined,
      errors: undefined,
      success: true,
      data,
    };
  } catch (error) {
    console.error("Update dealership error:", error);

    return {
      fieldErrors: undefined,
      errors: {
        general:
          error instanceof Error
            ? error.message
            : "An error occurred while updating the dealership",
      },
      success: false,
    };
  }
}

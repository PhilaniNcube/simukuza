"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { dealerships } from "@/lib/db/schema";
import { getSession } from "@/lib/auth-server";
import { newDealershipSchema } from "@/utils/types";

export async function addDealership(prevState: unknown, formData: FormData) {
  const validatedFields = newDealershipSchema.safeParse({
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
      errors: { general: "You must be logged in to add a dealership" },
      success: false,
    };
  }

  try {
    const [data] = await db
      .insert(dealerships)
      .values({
        name: validatedFields.data.name,
        contact_number: validatedFields.data.contact_number,
        email: validatedFields.data.email,
        location: validatedFields.data.location,
        profile_id: session.user.id,
      })
      .returning();

    revalidatePath("/dashboard/dealership");

    return {
      fieldErrors: undefined,
      errors: undefined,
      success: true,
      data,
    };
  } catch (error) {
    console.error("Add dealership error:", error);

    return {
      fieldErrors: undefined,
      errors: {
        general:
          error instanceof Error
            ? error.message
            : "An error occurred while adding the dealership",
      },
      success: false,
    };
  }
}

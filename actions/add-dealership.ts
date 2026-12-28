"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getSession, getSessionRole } from "@/lib/auth-server";
import { db } from "@/lib/db";
import { dealerships } from "@/lib/db/schema";
import { hasPermission } from "@/lib/permissions";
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

  const role = getSessionRole(session);
  const canManageOwn = hasPermission(role, { dealership: ["manage:own"] });
  const canManageAny = hasPermission(role, { dealership: ["manage:any"] });

  if (!canManageOwn && !canManageAny) {
    return {
      fieldErrors: undefined,
      errors: {
        general: "Only dealership accounts can register a dealership profile.",
      },
      success: false,
    };
  }

  try {
    const [existing] = await db
      .select({ id: dealerships.id })
      .from(dealerships)
      .where(eq(dealerships.profile_id, session.user.id))
      .limit(1);

    if (existing) {
      return {
        fieldErrors: undefined,
        errors: {
          general: "Each dealership account can only manage one dealership.",
        },
        success: false,
      };
    }

    const [data] = await db
      .insert(dealerships)
      .values({
        name: validatedFields.data.name,
        contact_number: validatedFields.data.contact_number,
        email: validatedFields.data.email,
        location: validatedFields.data.location,
        profile_id: session.user.id,
        status: "pending",
      })
      .returning();

    revalidatePath("/dashboard/dealership");
    revalidatePath("/dashboard");
    revalidatePath("/staff/dealerships");
    revalidatePath("/staff/approvals");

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

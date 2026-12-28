"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getSession, getSessionRole } from "@/lib/auth-server";
import { db } from "@/lib/db";
import { carMakes } from "@/lib/db/schema";
import { hasPermission } from "@/lib/permissions";
import { carMakeSchema } from "@/utils/types";

export async function addCarMake(prevState: unknown, formData: FormData) {
  const session = await getSession();

  if (!session) {
    return { status: 401, message: "Unauthorized" };
  }

  const role = getSessionRole(session);

  if (!hasPermission(role, { carMake: ["manage"] })) {
    return { status: 403, message: "Forbidden" };
  }

  const parsed = carMakeSchema.safeParse({
    name: formData.get("name"),
  });

  if (!parsed.success) {
    return {
      status: 400,
      message:
        parsed.error.flatten().fieldErrors.name?.[0] || "Invalid make name.",
    };
  }

  try {
    await db.insert(carMakes).values({ name: parsed.data.name });

    revalidatePath("/staff/makes");
    revalidatePath("/dashboard/new-car");

    return { status: 200, message: `Added "${parsed.data.name}".` };
  } catch (error) {
    console.error("Add car make error:", error);
    return {
      status: 400,
      message: "That car make already exists or could not be added.",
    };
  }
}

export async function deleteCarMake(id: number) {
  const session = await getSession();

  if (!session) {
    return { status: 401, message: "Unauthorized" };
  }

  const role = getSessionRole(session);

  if (!hasPermission(role, { carMake: ["manage"] })) {
    return { status: 403, message: "Forbidden" };
  }

  try {
    await db.delete(carMakes).where(eq(carMakes.id, id));

    revalidatePath("/staff/makes");
    revalidatePath("/dashboard/new-car");

    return { status: 200, message: "Car make deleted." };
  } catch (error) {
    console.error("Delete car make error:", error);
    return { status: 500, message: "Failed to delete car make." };
  }
}

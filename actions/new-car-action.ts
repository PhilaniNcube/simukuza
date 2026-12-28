"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getSession, getSessionRole } from "@/lib/auth-server";
import { db } from "@/lib/db";
import { carListings, cars, dealerships } from "@/lib/db/schema";
import {
  hasPermission,
  isStaffOrOwner,
  type ListingStatus,
} from "@/lib/permissions";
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

  const role = getSessionRole(session);

  if (!hasPermission(role, { car: ["create"] })) {
    return {
      status: 403,
      errors: undefined,
      data: undefined,
      message:
        "Buyer accounts cannot list vehicles. Upgrade to a seller or dealership account first.",
    };
  }

  try {
    let dealershipId: number | null = null;
    let listingStatus: ListingStatus = "pending_review";

    if (isStaffOrOwner(role)) {
      listingStatus = "published";
    } else if (role === "dealership") {
      const [dealership] = await db
        .select({ id: dealerships.id, status: dealerships.status })
        .from(dealerships)
        .where(eq(dealerships.profile_id, session.user.id))
        .limit(1);

      if (dealership?.status === "suspended") {
        return {
          status: 403,
          errors: undefined,
          data: undefined,
          message:
            "Your dealership account is currently suspended and cannot publish new listings.",
        };
      }

      dealershipId = dealership?.id ?? null;
      listingStatus =
        dealership?.status === "verified" ? "published" : "pending_review";
    } else {
      // Individual sellers always require staff approval.
      listingStatus = "pending_review";
    }

    const now = new Date().toISOString();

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
        dealership_id: dealershipId,
        listing_status: listingStatus,
        transmission: validatedFields.data.transmission,
        engine_type: validatedFields.data.engine_type,
        capacity: validatedFields.data.capacity,
        condition: validatedFields.data.condition,
      })
      .returning();

    await db.insert(carListings).values({
      car_id: data.id,
      status: listingStatus,
      listed_at: listingStatus === "published" ? now : null,
      updated_at: now,
    });

    revalidatePath("/dashboard/cars");
    revalidatePath("/dashboard");
    revalidatePath("/staff/approvals");
    revalidatePath("/staff/cars");
    revalidatePath("/staff");
    revalidatePath("/cars");

    return {
      status: 200,
      errors: undefined,
      data,
      redirectBase: isStaffOrOwner(role) ? "/staff/cars" : "/dashboard/cars",
      message:
        listingStatus === "published"
          ? "Car added and published live."
          : "Car added and submitted for Simukuza staff approval.",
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

"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getSession, getSessionRole } from "@/lib/auth-server";
import { db } from "@/lib/db";
import { carListings, cars } from "@/lib/db/schema";
import { hasPermission } from "@/lib/permissions";
import { rejectCarSchema } from "@/utils/types";

export async function approveCar(carId: number) {
  const session = await getSession();

  if (!session) {
    return { status: 401, message: "Unauthorized" };
  }

  const role = getSessionRole(session);

  if (!hasPermission(role, { listing: ["moderate"] })) {
    return {
      status: 403,
      message: "Only Simukuza staff or the owner can approve listings.",
    };
  }

  if (!Number.isInteger(carId)) {
    return { status: 400, message: "Invalid car id." };
  }

  const now = new Date().toISOString();

  try {
    const [updated] = await db
      .update(cars)
      .set({
        listing_status: "published",
        rejection_reason: null,
        reviewed_by: session.user.id,
        reviewed_at: now,
        updated_at: now,
      })
      .where(eq(cars.id, carId))
      .returning();

    if (!updated) {
      return { status: 404, message: "Car not found." };
    }

    const [existingListing] = await db
      .select({ id: carListings.id })
      .from(carListings)
      .where(eq(carListings.car_id, carId))
      .limit(1);

    if (existingListing) {
      await db
        .update(carListings)
        .set({ status: "published", listed_at: now, updated_at: now })
        .where(eq(carListings.id, existingListing.id));
    } else {
      await db.insert(carListings).values({
        car_id: carId,
        status: "published",
        listed_at: now,
        updated_at: now,
      });
    }

    revalidatePath("/staff/approvals");
    revalidatePath("/staff/cars");
    revalidatePath("/staff");
    revalidatePath("/dashboard/cars");
    revalidatePath(`/dashboard/cars/${carId}`);
    revalidatePath("/cars");
    revalidatePath(`/cars/${carId}`);

    return { status: 200, message: "Car approved and published live." };
  } catch (error) {
    console.error("Approve car error:", error);
    return { status: 500, message: "Failed to approve car." };
  }
}

export async function rejectCar(carId: number, reason: string) {
  const session = await getSession();

  if (!session) {
    return { status: 401, message: "Unauthorized" };
  }

  const role = getSessionRole(session);

  if (!hasPermission(role, { listing: ["moderate"] })) {
    return {
      status: 403,
      message: "Only Simukuza staff or the owner can reject listings.",
    };
  }

  const parsed = rejectCarSchema.safeParse({ car_id: carId, reason });

  if (!parsed.success) {
    return {
      status: 400,
      message:
        parsed.error.flatten().fieldErrors.reason?.[0] ||
        "Please provide a valid rejection reason.",
    };
  }

  const now = new Date().toISOString();

  try {
    const [updated] = await db
      .update(cars)
      .set({
        listing_status: "rejected",
        rejection_reason: parsed.data.reason,
        reviewed_by: session.user.id,
        reviewed_at: now,
        updated_at: now,
      })
      .where(eq(cars.id, parsed.data.car_id))
      .returning();

    if (!updated) {
      return { status: 404, message: "Car not found." };
    }

    const [existingListing] = await db
      .select({ id: carListings.id })
      .from(carListings)
      .where(eq(carListings.car_id, parsed.data.car_id))
      .limit(1);

    if (existingListing) {
      await db
        .update(carListings)
        .set({ status: "rejected", updated_at: now })
        .where(eq(carListings.id, existingListing.id));
    } else {
      await db.insert(carListings).values({
        car_id: parsed.data.car_id,
        status: "rejected",
        updated_at: now,
      });
    }

    revalidatePath("/staff/approvals");
    revalidatePath("/staff/cars");
    revalidatePath("/staff");
    revalidatePath("/dashboard/cars");
    revalidatePath(`/dashboard/cars/${parsed.data.car_id}`);
    revalidatePath("/cars");
    revalidatePath(`/cars/${parsed.data.car_id}`);

    return { status: 200, message: "Car listing rejected." };
  } catch (error) {
    console.error("Reject car error:", error);
    return { status: 500, message: "Failed to reject car." };
  }
}

export async function resubmitCar(carId: number) {
  const session = await getSession();

  if (!session) {
    return { status: 401, message: "Unauthorized" };
  }

  const role = getSessionRole(session);

  if (!hasPermission(role, { car: ["update:own"] })) {
    return { status: 403, message: "You do not have permission to resubmit." };
  }

  const now = new Date().toISOString();

  try {
    const [updated] = await db
      .update(cars)
      .set({
        listing_status: "pending_review",
        rejection_reason: null,
        updated_at: now,
      })
      .where(
        and(
          eq(cars.id, carId),
          eq(cars.user_id, session.user.id),
          eq(cars.listing_status, "rejected")
        )
      )
      .returning();

    if (!updated) {
      return {
        status: 404,
        message: "Rejected listing not found or you do not own it.",
      };
    }

    await db
      .update(carListings)
      .set({ status: "pending_review", updated_at: now })
      .where(eq(carListings.car_id, carId));

    revalidatePath("/dashboard/cars");
    revalidatePath(`/dashboard/cars/${carId}`);
    revalidatePath("/dashboard");
    revalidatePath("/staff/approvals");
    revalidatePath("/staff/cars");
    revalidatePath("/staff");

    return {
      status: 200,
      message: "Car resubmitted for Simukuza staff approval.",
    };
  } catch (error) {
    console.error("Resubmit car error:", error);
    return { status: 500, message: "Failed to resubmit car." };
  }
}

export async function toggleCarSold(carId: number, sold: boolean) {
  const session = await getSession();

  if (!session) {
    return { status: 401, message: "Unauthorized" };
  }

  const role = getSessionRole(session);
  const canAny = hasPermission(role, { car: ["mark-sold:any"] });
  const canOwn = hasPermission(role, { car: ["mark-sold:own"] });

  if (!canAny && !canOwn) {
    return { status: 403, message: "Forbidden" };
  }

  try {
    const [updated] = await db
      .update(cars)
      .set({ sold, updated_at: new Date().toISOString() })
      .where(
        canAny
          ? eq(cars.id, carId)
          : and(eq(cars.id, carId), eq(cars.user_id, session.user.id))
      )
      .returning();

    if (!updated) {
      return { status: 404, message: "Car not found or forbidden." };
    }

    revalidatePath("/dashboard/cars");
    revalidatePath(`/dashboard/cars/${carId}`);
    revalidatePath("/dashboard");
    revalidatePath("/staff/cars");
    revalidatePath("/cars");
    revalidatePath(`/cars/${carId}`);

    return {
      status: 200,
      message: sold ? "Car marked as sold." : "Car marked as available.",
    };
  } catch (error) {
    console.error("Toggle car sold error:", error);
    return { status: 500, message: "Failed to update availability." };
  }
}

export async function deleteCar(carId: number) {
  const session = await getSession();

  if (!session) {
    return { status: 401, message: "Unauthorized" };
  }

  const role = getSessionRole(session);
  const canDeleteAny = hasPermission(role, { car: ["delete:any"] });
  const canDeleteOwn = hasPermission(role, { car: ["delete:own"] });

  if (!canDeleteAny && !canDeleteOwn) {
    return { status: 403, message: "Forbidden" };
  }

  try {
    const [deleted] = await db
      .delete(cars)
      .where(
        canDeleteAny
          ? eq(cars.id, carId)
          : and(eq(cars.id, carId), eq(cars.user_id, session.user.id))
      )
      .returning();

    if (!deleted) {
      return { status: 404, message: "Car not found or forbidden." };
    }

    revalidatePath("/dashboard/cars");
    revalidatePath("/dashboard/dealership");
    revalidatePath("/dashboard");
    revalidatePath("/staff/cars");
    revalidatePath("/staff/approvals");
    revalidatePath("/staff");
    revalidatePath("/cars");

    return { status: 200, message: "Car deleted." };
  } catch (error) {
    console.error("Delete car error:", error);
    return { status: 500, message: "Failed to delete car." };
  }
}

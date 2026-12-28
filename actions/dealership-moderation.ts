"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getSession, getSessionRole } from "@/lib/auth-server";
import { db } from "@/lib/db";
import { dealerships } from "@/lib/db/schema";
import {
  DEALERSHIP_STATUSES,
  hasPermission,
  type DealershipStatus,
} from "@/lib/permissions";

export async function updateDealershipStatus(
  dealershipId: number,
  status: DealershipStatus
) {
  const session = await getSession();

  if (!session) {
    return { status: 401, message: "Unauthorized" };
  }

  const role = getSessionRole(session);

  if (!hasPermission(role, { dealership: ["verify"] })) {
    return {
      status: 403,
      message: "Only Simukuza staff or the owner can update dealership status.",
    };
  }

  if (
    !Number.isInteger(dealershipId) ||
    !(DEALERSHIP_STATUSES as readonly string[]).includes(status)
  ) {
    return { status: 400, message: "Invalid dealership status request." };
  }

  const now = new Date().toISOString();

  try {
    const [updated] = await db
      .update(dealerships)
      .set({
        status,
        verified_by: status === "verified" ? session.user.id : null,
        verified_at: status === "verified" ? now : null,
        updated_at: now,
      })
      .where(eq(dealerships.id, dealershipId))
      .returning();

    if (!updated) {
      return { status: 404, message: "Dealership not found." };
    }

    revalidatePath("/staff/dealerships");
    revalidatePath("/staff/approvals");
    revalidatePath("/staff");
    revalidatePath("/dashboard/dealership");
    revalidatePath("/dashboard");

    return {
      status: 200,
      message: `Dealership status updated to ${status}.`,
    };
  } catch (error) {
    console.error("Update dealership status error:", error);
    return { status: 500, message: "Failed to update dealership status." };
  }
}

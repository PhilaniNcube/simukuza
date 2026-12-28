"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getSession, getSessionRole } from "@/lib/auth-server";
import { db } from "@/lib/db";
import { session as sessionTable, user } from "@/lib/db/schema";
import {
  isOwner,
  isStaffOrOwner,
  normalizeRole,
  type UserRole,
} from "@/lib/permissions";
import { updateUserRoleSchema } from "@/utils/types";

export async function toggleUserBan(
  targetUserId: string,
  banned: boolean,
  reason?: string
) {
  const currentSession = await getSession();

  if (!currentSession) {
    return { status: 401, message: "Unauthorized" };
  }

  const actorRole = getSessionRole(currentSession);

  if (!isStaffOrOwner(actorRole)) {
    return { status: 403, message: "Forbidden" };
  }

  if (targetUserId === currentSession.user.id) {
    return { status: 400, message: "You cannot ban your own account." };
  }

  try {
    const [target] = await db
      .select({ id: user.id, role: user.role })
      .from(user)
      .where(eq(user.id, targetUserId))
      .limit(1);

    if (!target) {
      return { status: 404, message: "User not found." };
    }

    const targetRole = normalizeRole(target.role);

    if (targetRole === "owner") {
      return { status: 403, message: "The site owner cannot be banned." };
    }

    if (targetRole === "staff" && !isOwner(actorRole)) {
      return {
        status: 403,
        message: "Only the site owner can ban or unban staff members.",
      };
    }

    await db
      .update(user)
      .set({
        banned,
        banReason: banned ? reason?.trim() || "Suspended by Simukuza staff" : null,
        banExpires: null,
        updatedAt: new Date(),
      })
      .where(eq(user.id, targetUserId));

    if (banned) {
      // Immediately revoke active sessions for suspended accounts.
      await db
        .delete(sessionTable)
        .where(eq(sessionTable.userId, targetUserId));
    }

    revalidatePath("/staff/users");
    revalidatePath("/staff/team");

    return {
      status: 200,
      message: banned ? "User suspended." : "User suspension lifted.",
    };
  } catch (error) {
    console.error("Toggle user ban error:", error);
    return { status: 500, message: "Failed to update user status." };
  }
}

export async function updateUserRole(targetUserId: string, nextRole: UserRole) {
  const currentSession = await getSession();

  if (!currentSession) {
    return { status: 401, message: "Unauthorized" };
  }

  const actorRole = getSessionRole(currentSession);

  if (!isOwner(actorRole)) {
    return {
      status: 403,
      message: "Only the site owner can change user roles.",
    };
  }

  const parsed = updateUserRoleSchema.safeParse({
    user_id: targetUserId,
    role: nextRole,
  });

  if (!parsed.success) {
    return { status: 400, message: "Invalid role." };
  }

  if (targetUserId === currentSession.user.id && nextRole !== "owner") {
    return {
      status: 400,
      message: "You cannot demote your own owner account.",
    };
  }

  try {
    const [updated] = await db
      .update(user)
      .set({
        role: parsed.data.role,
        updatedAt: new Date(),
      })
      .where(eq(user.id, parsed.data.user_id))
      .returning();

    if (!updated) {
      return { status: 404, message: "User not found." };
    }

    revalidatePath("/staff/users");
    revalidatePath("/staff/team");
    revalidatePath("/staff");

    return {
      status: 200,
      message: `Updated ${updated.email} to ${parsed.data.role}.`,
    };
  } catch (error) {
    console.error("Update user role error:", error);
    return { status: 500, message: "Failed to update user role." };
  }
}

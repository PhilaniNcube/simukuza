"use server";

import { createHash, randomBytes, randomUUID } from "crypto";
import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect, RedirectType } from "next/navigation";
import { APIError } from "better-auth/api";
import { auth } from "@/lib/auth";
import { getSession, getSessionRole } from "@/lib/auth-server";
import { db } from "@/lib/db";
import { staffInvitations, user } from "@/lib/db/schema";
import { sendStaffInviteEmail } from "@/lib/email";
import { hasPermission } from "@/lib/permissions";
import { acceptStaffInviteSchema, staffInviteSchema } from "@/utils/types";

const INVITE_TTL_DAYS = 7;
const INVITE_TTL_MS = INVITE_TTL_DAYS * 24 * 60 * 60 * 1000;

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

async function getAppBaseUrl(): Promise<string> {
  const configured =
    process.env.BETTER_AUTH_URL?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim();

  if (configured) {
    return configured.replace(/\/+$/, "");
  }

  const headerStore = await headers();
  const host = headerStore.get("x-forwarded-host") || headerStore.get("host");
  const proto = headerStore.get("x-forwarded-proto") || "http";

  if (host) {
    return `${proto}://${host}`;
  }

  return "http://localhost:3000";
}

export async function createStaffInvite(
  prevState: unknown,
  formData: FormData
) {
  const session = await getSession();

  if (!session) {
    return {
      status: 401,
      message: "You must be logged in to invite staff.",
    };
  }

  const role = getSessionRole(session);

  if (!hasPermission(role, { staffInvite: ["create"] })) {
    return {
      status: 403,
      message: "Only the site owner can invite staff members.",
    };
  }

  const parsed = staffInviteSchema.safeParse({
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return {
      status: 400,
      errors: parsed.error.flatten().fieldErrors,
      message: parsed.error.flatten().fieldErrors.email?.[0] || "Invalid email",
    };
  }

  const email = parsed.data.email.trim().toLowerCase();

  try {
    const [existingUser] = await db
      .select({ id: user.id, role: user.role })
      .from(user)
      .where(sql`lower(${user.email}) = ${email}`)
      .limit(1);

    if (
      existingUser &&
      (existingUser.role === "owner" || existingUser.role === "staff")
    ) {
      return {
        status: 400,
        message: "This user is already a staff member.",
      };
    }

    // Revoke any previous pending invitations for the same email.
    await db
      .update(staffInvitations)
      .set({ status: "revoked" })
      .where(
        and(
          sql`lower(${staffInvitations.email}) = ${email}`,
          eq(staffInvitations.status, "pending")
        )
      );

    const rawToken = randomBytes(32).toString("hex");
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + INVITE_TTL_MS);

    await db.insert(staffInvitations).values({
      id: randomUUID(),
      email,
      token_hash: tokenHash,
      role: "staff",
      invited_by: session.user.id,
      status: "pending",
      expires_at: expiresAt,
    });

    const baseUrl = await getAppBaseUrl();
    const inviteUrl = `${baseUrl}/staff-invite?token=${rawToken}`;

    let emailWarning: string | undefined;
    try {
      const emailResult = await sendStaffInviteEmail({
        to: email,
        invitedByName: session.user.name,
        url: inviteUrl,
        expiresInDays: INVITE_TTL_DAYS,
      });

      if (!emailResult.sent) {
        emailWarning =
          "Email sending is not configured in this environment. Share the invitation link below directly.";
      }
    } catch (emailError) {
      console.error("Failed to send staff invite email:", emailError);
      emailWarning =
        "The invitation was created, but the email could not be delivered. Share the link below directly.";
    }

    revalidatePath("/staff/team");

    return {
      status: 200,
      inviteUrl,
      email,
      warning: emailWarning,
      message: emailWarning
        ? "Staff invitation created."
        : `Invitation sent to ${email}.`,
    };
  } catch (error) {
    console.error("Create staff invite error:", error);
    return {
      status: 500,
      message:
        error instanceof Error
          ? error.message
          : "Failed to create staff invitation.",
    };
  }
}

export async function revokeStaffInvite(inviteId: string) {
  const session = await getSession();

  if (!session) {
    return { status: 401, message: "Unauthorized" };
  }

  const role = getSessionRole(session);

  if (!hasPermission(role, { staffInvite: ["revoke"] })) {
    return {
      status: 403,
      message: "Only the site owner can revoke invitations.",
    };
  }

  try {
    const [updated] = await db
      .update(staffInvitations)
      .set({ status: "revoked" })
      .where(
        and(
          eq(staffInvitations.id, inviteId),
          eq(staffInvitations.status, "pending")
        )
      )
      .returning();

    if (!updated) {
      return {
        status: 404,
        message: "Pending invitation not found.",
      };
    }

    revalidatePath("/staff/team");

    return {
      status: 200,
      message: "Invitation revoked.",
    };
  } catch (error) {
    console.error("Revoke staff invite error:", error);
    return {
      status: 500,
      message: "Failed to revoke invitation.",
    };
  }
}

export async function acceptStaffInvite(
  prevState: unknown,
  formData: FormData
) {
  const rawToken = formData.get("token");
  const rawFullName = formData.get("full_name");
  const rawPassword = formData.get("password");
  const rawConfirmPassword = formData.get("confirm_password");

  const parsed = acceptStaffInviteSchema.safeParse({
    token: typeof rawToken === "string" ? rawToken.trim() : "",
    full_name:
      typeof rawFullName === "string" && rawFullName.trim()
        ? rawFullName.trim()
        : undefined,
    password:
      typeof rawPassword === "string" && rawPassword.length > 0
        ? rawPassword
        : undefined,
    confirm_password:
      typeof rawConfirmPassword === "string" && rawConfirmPassword.length > 0
        ? rawConfirmPassword
        : undefined,
  });

  if (!parsed.success) {
    return {
      status: 400,
      message: parsed.error.issues[0]?.message || "Invalid invitation details.",
    };
  }

  const tokenHash = hashToken(parsed.data.token);
  let shouldRedirect = false;

  try {
    const [invite] = await db
      .select()
      .from(staffInvitations)
      .where(eq(staffInvitations.token_hash, tokenHash))
      .limit(1);

    if (!invite) {
      return {
        status: 404,
        message: "This invitation link is invalid.",
      };
    }

    if (invite.status !== "pending") {
      return {
        status: 400,
        message:
          invite.status === "accepted"
            ? "This invitation has already been accepted."
            : "This invitation has been revoked.",
      };
    }

    if (invite.expires_at.getTime() < Date.now()) {
      return {
        status: 400,
        message: "This invitation has expired. Ask the site owner for a new one.",
      };
    }

    const inviteEmail = invite.email.trim().toLowerCase();

    const [existingUser] = await db
      .select({ id: user.id, email: user.email, role: user.role })
      .from(user)
      .where(sql`lower(${user.email}) = ${inviteEmail}`)
      .limit(1);

    if (existingUser) {
      const session = await getSession();

      if (!session || session.user.email.trim().toLowerCase() !== inviteEmail) {
        return {
          status: 401,
          needsLogin: true,
          message: `Please sign in as ${invite.email} to accept this invitation.`,
        };
      }

      const [acceptedInvite] = await db
        .update(staffInvitations)
        .set({
          status: "accepted",
          accepted_at: new Date(),
        })
        .where(
          and(
            eq(staffInvitations.id, invite.id),
            eq(staffInvitations.status, "pending")
          )
        )
        .returning({ id: staffInvitations.id });

      if (!acceptedInvite) {
        return {
          status: 400,
          message: "This invitation has already been accepted or revoked.",
        };
      }

      const nextRole =
        existingUser.role === "owner" ? "owner" : "staff";

      await db
        .update(user)
        .set({
          role: nextRole,
          emailVerified: true,
          updatedAt: new Date(),
        })
        .where(eq(user.id, existingUser.id));

      revalidatePath("/", "layout");
      shouldRedirect = true;
    } else {
      // New user accepting the invite must provide name and password.
      const { full_name, password, confirm_password } = parsed.data;

      if (!full_name || full_name.length < 2) {
        return {
          status: 400,
          message: "Please enter your full name.",
        };
      }

      if (!password || password.length < 8) {
        return {
          status: 400,
          message: "Password must be at least 8 characters.",
        };
      }

      if (password !== confirm_password) {
        return {
          status: 400,
          message: "Passwords do not match.",
        };
      }

      await auth.api.signUpEmail({
        body: {
          name: full_name,
          email: inviteEmail,
          password,
        },
        headers: await headers(),
      });

      await db
        .update(user)
        .set({
          role: "staff",
          emailVerified: true,
          updatedAt: new Date(),
        })
        .where(sql`lower(${user.email}) = ${inviteEmail}`);

      await db
        .update(staffInvitations)
        .set({
          status: "accepted",
          accepted_at: new Date(),
        })
        .where(
          and(
            eq(staffInvitations.id, invite.id),
            eq(staffInvitations.status, "pending")
          )
        );

      revalidatePath("/", "layout");
      shouldRedirect = true;
    }
  } catch (error) {
    if (error instanceof APIError) {
      return {
        status: 400,
        message: error.message || "Unable to accept invitation.",
      };
    }

    console.error("Accept staff invite error:", error);
    return {
      status: 500,
      message:
        error instanceof Error
          ? error.message
          : "An error occurred while accepting the invitation.",
    };
  }

  if (shouldRedirect) {
    redirect("/staff", RedirectType.replace);
  }

  return {
    status: 500,
    message: "An error occurred while accepting the invitation.",
  };
}

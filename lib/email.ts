import { Resend } from "resend";

import ResetPasswordEmail from "@/emails/reset-password-email";
import StaffInviteEmail from "@/emails/staff-invite-email";
import { EMAIL_FROM } from "./email-config";

type ResetPasswordEmailParams = {
  to: string;
  name: string;
  url: string;
};

type StaffInviteEmailParams = {
  to: string;
  invitedByName: string;
  url: string;
  expiresInDays?: number;
};

export async function sendPasswordResetEmail({
  to,
  name,
  url,
}: ResetPasswordEmailParams) {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    // In development (or when email is not configured), surface the link in
    // the server logs so password resets can still be tested.
    console.info(`[auth] Password reset link for ${to} (${name}): ${url}`);
    return;
  }

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from: EMAIL_FROM,
    to,
    subject: "Reset your Simukuza password",
    react: ResetPasswordEmail({ name, url }),
  });

  if (error) {
    console.error("[auth] Failed to send password reset email:", error);
    throw new Error("Failed to send password reset email");
  }
}

export async function sendStaffInviteEmail({
  to,
  invitedByName,
  url,
  expiresInDays = 7,
}: StaffInviteEmailParams) {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    console.info(
      `[auth] Staff invite link for ${to} (invited by ${invitedByName}): ${url}`
    );
    return { sent: false as const, reason: "missing_api_key" as const };
  }

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from: EMAIL_FROM,
    to,
    subject: "You're invited to join Simukuza Staff",
    react: StaffInviteEmail({ invitedByName, url, expiresInDays }),
  });

  if (error) {
    console.error("[auth] Failed to send staff invite email:", error);
    throw new Error("Failed to send staff invite email");
  }

  return { sent: true as const };
}

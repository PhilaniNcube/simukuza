import { Resend } from "resend";

import ResetPasswordEmail from "@/emails/reset-password-email";
import { EMAIL_FROM } from "./email-config";

type ResetPasswordEmailParams = {
  to: string;
  name: string;
  url: string;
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

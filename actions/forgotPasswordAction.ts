"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { forgotPasswordSchema } from "@/utils/types";

export async function forgotPassword(prevState: unknown, formData: FormData) {
  const validatedFields = forgotPasswordSchema.safeParse({
    email: formData.get("email"),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: "Invalid email. Please check your input.",
    };
  }

  const { email } = validatedFields.data;

  try {
    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL ??
      process.env.BETTER_AUTH_URL ??
      "http://localhost:3000";

    await auth.api.requestPasswordReset({
      body: {
        email,
        redirectTo: `${siteUrl.replace(/\/+$/, "")}/reset-password`,
      },
      headers: await headers(),
    });

    return {
      errors: undefined,
      message: "Password reset email sent. Please check your inbox.",
    };
  } catch (error) {
    console.error("Forgot password error:", error);
    return {
      errors: undefined,
      message: "An error occurred. Please try again later.",
    };
  }
}

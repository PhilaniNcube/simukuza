"use server";

import { sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { APIError } from "better-auth/api";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { user } from "@/lib/db/schema";
import {
  getDefaultRouteForRole,
  isSafeCallbackUrl,
  normalizeRole,
} from "@/lib/permissions";
import { loginSchema } from "@/utils/types";

export async function loginAction(prevState: unknown, formData: FormData) {
  const validatedFields = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!validatedFields.success) {
    return {
      status: 400,
      errors: validatedFields.error.flatten().fieldErrors,
      message: "Invalid fields",
    };
  }

  const { email, password } = validatedFields.data;
  const rawCallbackUrl = formData.get("callbackUrl");
  const safeCallbackUrl =
    typeof rawCallbackUrl === "string"
      ? isSafeCallbackUrl(rawCallbackUrl)
      : null;

  try {
    await auth.api.signInEmail({
      body: {
        email,
        password,
      },
      headers: await headers(),
    });

    const [dbUser] = await db
      .select({ role: user.role })
      .from(user)
      .where(sql`lower(${user.email}) = ${email.trim().toLowerCase()}`)
      .limit(1);

    const role = normalizeRole(dbUser?.role);
    const redirectTo = safeCallbackUrl ?? getDefaultRouteForRole(role);

    revalidatePath("/", "layout");

    return {
      status: 200,
      redirectTo,
      message: "User logged in successfully",
    };
  } catch (error) {
    if (error instanceof APIError) {
      return {
        status: 400,
        message: error.message || "Invalid email or password",
      };
    }

    console.error("Login error:", error);

    return {
      status: 500,
      message: "An error occurred while trying to log in",
    };
  }
}

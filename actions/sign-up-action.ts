"use server";

import { sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { APIError } from "better-auth/api";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { user } from "@/lib/db/schema";
import { getDefaultRouteForRole } from "@/lib/permissions";
import { signUpSchema } from "@/utils/types";

export async function signUpAction(prevState: unknown, formData: FormData) {
  const rawAccountType = formData.get("account_type");

  const validatedFields = signUpSchema.safeParse({
    full_name: formData.get("full_name"),
    email: formData.get("email"),
    password: formData.get("password"),
    account_type:
      typeof rawAccountType === "string" && rawAccountType.trim()
        ? rawAccountType.trim()
        : "buyer",
  });

  if (!validatedFields.success) {
    return {
      status: 400,
      errors: validatedFields.error.flatten().fieldErrors,
      message: "Invalid fields",
    };
  }

  // Strictly whitelisted to buyer | seller | dealership by signUpSchema.
  // Privileged roles (staff / owner) can NEVER be created via public sign-up.
  const { full_name, email, password, account_type } = validatedFields.data;

  try {
    await auth.api.signUpEmail({
      body: {
        name: full_name,
        email,
        password,
      },
      headers: await headers(),
    });

    if (account_type !== "buyer") {
      await db
        .update(user)
        .set({
          role: account_type,
          updatedAt: new Date(),
        })
        .where(sql`lower(${user.email}) = ${email.trim().toLowerCase()}`);
    }

    revalidatePath("/", "layout");

    return {
      status: 200,
      redirectTo: getDefaultRouteForRole(account_type),
      message: "Account created successfully",
    };
  } catch (error) {
    if (error instanceof APIError) {
      return {
        status: 400,
        message: error.message,
      };
    }

    console.error("Sign up error:", error);

    return {
      status: 500,
      message: "An error occurred while creating your account",
    };
  }
}

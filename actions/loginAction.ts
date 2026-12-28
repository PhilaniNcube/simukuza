"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { APIError } from "better-auth/api";
import { auth } from "@/lib/auth";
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

  try {
    await auth.api.signInEmail({
      body: {
        email,
        password,
      },
      headers: await headers(),
    });

    revalidatePath("/", "layout");

    return {
      status: 200,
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

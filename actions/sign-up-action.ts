"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { APIError } from "better-auth/api";
import { auth } from "@/lib/auth";
import { signUpSchema } from "@/utils/types";

export async function signUpAction(prevState: unknown, formData: FormData) {
  const validatedFields = signUpSchema.safeParse({
    full_name: formData.get("full_name"),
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

  const { full_name, email, password } = validatedFields.data;

  try {
    await auth.api.signUpEmail({
      body: {
        name: full_name,
        email,
        password,
      },
      headers: await headers(),
    });

    revalidatePath("/");

    return {
      status: 200,
      message: "User created successfully",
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

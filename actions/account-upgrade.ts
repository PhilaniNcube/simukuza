"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSession, getSessionRole } from "@/lib/auth-server";
import { db } from "@/lib/db";
import { user } from "@/lib/db/schema";

export async function upgradeToSeller() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const role = getSessionRole(session);

  if (role === "buyer") {
    await db
      .update(user)
      .set({ role: "seller", updatedAt: new Date() })
      .where(eq(user.id, session.user.id));

    revalidatePath("/", "layout");
  }

  redirect("/dashboard");
}

export async function upgradeToDealership() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const role = getSessionRole(session);

  if (role === "buyer" || role === "seller") {
    await db
      .update(user)
      .set({ role: "dealership", updatedAt: new Date() })
      .where(eq(user.id, session.user.id));

    revalidatePath("/", "layout");
  }

  redirect("/dashboard/dealership");
}

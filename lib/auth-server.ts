import "server-only";

import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import {
  getDefaultRouteForRole,
  normalizeRole,
  type UserRole,
} from "@/lib/permissions";

export const getSession = cache(async () => {
  return auth.api.getSession({ headers: await headers() });
});

export const getCurrentUser = cache(async () => {
  const session = await getSession();
  return session?.user ?? null;
});

export function getSessionRole(
  session: Awaited<ReturnType<typeof getSession>> | null | undefined
): UserRole {
  return normalizeRole(
    (session?.user as { role?: string | null } | undefined)?.role
  );
}

export async function requireSession() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  return {
    session,
    user: session.user,
    role: getSessionRole(session),
  };
}

export async function requireRole(allowedRoles: readonly UserRole[]) {
  const result = await requireSession();

  if (!allowedRoles.includes(result.role)) {
    redirect(getDefaultRouteForRole(result.role));
  }

  return result;
}

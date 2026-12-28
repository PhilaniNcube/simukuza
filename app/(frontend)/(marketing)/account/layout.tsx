import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { requireSession } from "@/lib/auth-server";

async function AccountAuthGate() {
  await connection();
  await requireSession();
  return null;
}

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 pt-28">
      <Suspense fallback={null}>
        <AccountAuthGate />
      </Suspense>
      <div className="mb-8 border-b border-gray-200 pb-4">
        <h1 className="text-2xl font-bold text-gray-900">My Account</h1>
        <p className="mt-1 text-sm text-gray-600">
          Manage your profile, inquiries, and vehicle reviews.
        </p>
        <nav className="mt-4 flex flex-wrap gap-2" aria-label="Account navigation">
          <Link
            href="/account"
            className="rounded-md px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            Overview
          </Link>
          <Link
            href="/account/inquiries"
            className="rounded-md px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            My Inquiries
          </Link>
          <Link
            href="/account/reviews"
            className="rounded-md px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            My Reviews
          </Link>
        </nav>
      </div>
      {children}
    </div>
  );
}

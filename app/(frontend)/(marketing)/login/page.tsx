import { Suspense } from "react";
import { isSafeCallbackUrl } from "@/lib/permissions";
import LoginForm from "./login-form";

async function LoginWithParams({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const { callbackUrl } = await searchParams;
  const safeCallback = isSafeCallbackUrl(callbackUrl) ?? undefined;

  return <LoginForm callbackUrl={safeCallback} />;
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  return (
    <Suspense fallback={<LoginForm />}>
      <LoginWithParams searchParams={searchParams} />
    </Suspense>
  );
}

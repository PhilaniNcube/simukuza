import { Suspense } from "react";
import ResetPasswordForm from "./reset-password-form";

async function ResetPasswordWithParams({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; error?: string }>;
}) {
  const { token, error } = await searchParams;

  return <ResetPasswordForm token={token} error={error} />;
}

export default function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; error?: string }>;
}) {
  return (
    <Suspense fallback={<ResetPasswordForm />}>
      <ResetPasswordWithParams searchParams={searchParams} />
    </Suspense>
  );
}

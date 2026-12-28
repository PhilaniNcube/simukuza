"use client";

import { startTransition, useActionState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, CircleDashed, ShieldCheck } from "lucide-react";
import { acceptStaffInvite } from "@/actions/staff-invitations";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type StaffInviteFormProps = {
  token: string;
  email: string;
  hasExistingUser: boolean;
  isMatchingSignedInUser: boolean;
  signedInEmail?: string | null;
};

export default function StaffInviteForm({
  token,
  email,
  hasExistingUser,
  isMatchingSignedInUser,
  signedInEmail,
}: StaffInviteFormProps) {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(
    acceptStaffInvite,
    null
  );

  useEffect(() => {
    if (state?.status === 200 && state.redirectTo) {
      router.push(state.redirectTo);
      router.refresh();
    }
  }, [state, router]);

  const loginHref = `/login?callbackUrl=${encodeURIComponent(
    `/staff-invite?token=${token}`
  )}`;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center gap-2 text-primary mb-2">
            <ShieldCheck className="h-5 w-5" />
            <span className="text-xs font-semibold uppercase tracking-wide">
              Simukuza Staff Invitation
            </span>
          </div>
          <CardTitle className="text-2xl font-bold">
            Join the Staff Portal
          </CardTitle>
          <CardDescription>
            This invitation is exclusively for <strong>{email}</strong>.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {hasExistingUser && !isMatchingSignedInUser ? (
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                An account already exists for <strong>{email}</strong>.{" "}
                {signedInEmail ? (
                  <>
                    You are currently signed in as{" "}
                    <strong>{signedInEmail}</strong>. Please sign in with the
                    invited email address to accept.
                  </>
                ) : (
                  <>Please sign in to accept your staff role.</>
                )}
              </p>
              <Button asChild className="w-full">
                <Link href={loginHref}>Sign in as {email}</Link>
              </Button>
            </div>
          ) : (
            <form
              action={(formData: FormData) => {
                startTransition(() => {
                  formAction(formData);
                });
              }}
              className="space-y-4"
            >
              <input type="hidden" name="token" value={token} />

              {!hasExistingUser ? (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="full_name">Full Name</Label>
                    <Input
                      id="full_name"
                      name="full_name"
                      type="text"
                      placeholder="Your full name"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Create Password</Label>
                    <Input
                      id="password"
                      name="password"
                      type="password"
                      autoComplete="new-password"
                      minLength={8}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirm_password">Confirm Password</Label>
                    <Input
                      id="confirm_password"
                      name="confirm_password"
                      type="password"
                      autoComplete="new-password"
                      minLength={8}
                      required
                    />
                  </div>
                </>
              ) : (
                <p className="text-sm text-gray-600">
                  Signed in as <strong>{email}</strong>. Click below to
                  activate your Simukuza Staff access.
                </p>
              )}

              {state?.message && (
                <div
                  className={`flex items-center space-x-2 ${
                    state.status >= 400 ? "text-red-600" : "text-green-600"
                  }`}
                  role="alert"
                >
                  {state.status >= 400 ? (
                    <AlertCircle size={16} />
                  ) : (
                    <CheckCircle2 size={16} />
                  )}
                  <span className="text-sm">{state.message}</span>
                </div>
              )}

              <Button type="submit" className="w-full" disabled={isPending}>
                {isPending && (
                  <CircleDashed className="mr-2 h-4 w-4 animate-spin" />
                )}
                {hasExistingUser
                  ? "Accept Staff Role"
                  : "Create Staff Account"}
              </Button>
            </form>
          )}
        </CardContent>
        <CardFooter className="justify-center">
          <Link href="/" className="text-sm text-gray-600 hover:underline">
            Return to Simukuza home
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}

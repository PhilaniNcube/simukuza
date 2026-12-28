import { createHash } from "crypto";
import { Suspense } from "react";
import Link from "next/link";
import { eq, sql } from "drizzle-orm";
import { connection } from "next/server";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { getSession, getSessionRole } from "@/lib/auth-server";
import { db } from "@/lib/db";
import { staffInvitations, user } from "@/lib/db/schema";
import { isStaffOrOwner } from "@/lib/permissions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import StaffInviteForm from "./staff-invite-form";

function InvalidInviteCard({ message }: { message: string }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center gap-2 text-red-600">
            <AlertCircle className="h-5 w-5" />
            <CardTitle>Invitation Unavailable</CardTitle>
          </div>
          <CardDescription>{message}</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600">
            Ask the Simukuza site owner to send you a fresh staff invitation.
          </p>
        </CardContent>
        <CardFooter>
          <Button asChild variant="outline" className="w-full">
            <Link href="/">Back to Home</Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

function AcceptedInviteCard({
  isAcceptedStaffSession,
  email,
  signedInEmail,
}: {
  isAcceptedStaffSession: boolean;
  email: string;
  signedInEmail?: string | null;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center gap-2 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
            <CardTitle>Invitation Already Accepted</CardTitle>
          </div>
          <CardDescription>
            {isAcceptedStaffSession
              ? `Your staff access for ${email} is already active.`
              : "This staff invitation has already been accepted."}
          </CardDescription>
        </CardHeader>
        {!isAcceptedStaffSession && (
          <CardContent>
            <p className="text-sm text-gray-600">
              If this is your account, sign in to access the Simukuza Staff
              Portal.
              {signedInEmail ? (
                <>
                  {" "}
                  You are currently signed in as{" "}
                  <strong>{signedInEmail}</strong>.
                </>
              ) : null}
            </p>
          </CardContent>
        )}
        <CardFooter className="flex flex-col gap-2">
          <Button asChild className="w-full">
            <Link
              href={
                isAcceptedStaffSession
                  ? "/staff"
                  : "/login?callbackUrl=%2Fstaff"
              }
            >
              {isAcceptedStaffSession
                ? "Go to Staff Portal"
                : "Sign In to Staff Portal"}
            </Link>
          </Button>
          <Button asChild variant="outline" className="w-full">
            <Link href="/">Back to Home</Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

function isExpiredDate(date: Date): boolean {
  return date.getTime() < Date.now();
}

async function StaffInviteLoader({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  await connection();
  const { token } = await searchParams;

  if (!token || token.trim().length < 10) {
    return (
      <InvalidInviteCard message="This invitation link is missing or malformed." />
    );
  }

  const trimmedToken = token.trim();
  const tokenHash = createHash("sha256").update(trimmedToken).digest("hex");

  const [invite] = await db
    .select()
    .from(staffInvitations)
    .where(eq(staffInvitations.token_hash, tokenHash))
    .limit(1);

  if (!invite) {
    return <InvalidInviteCard message="This invitation link is invalid." />;
  }

  const inviteEmail = invite.email.trim().toLowerCase();

  if (invite.status === "accepted") {
    const session = await getSession();
    const isAcceptedStaffSession =
      Boolean(session) &&
      session!.user.email.trim().toLowerCase() === inviteEmail &&
      isStaffOrOwner(getSessionRole(session));

    return (
      <AcceptedInviteCard
        isAcceptedStaffSession={isAcceptedStaffSession}
        email={invite.email}
        signedInEmail={session?.user.email ?? null}
      />
    );
  }

  if (invite.status === "revoked") {
    return <InvalidInviteCard message="This invitation has been revoked." />;
  }

  if (isExpiredDate(invite.expires_at)) {
    return <InvalidInviteCard message="This invitation link has expired." />;
  }

  const [[existingUser], session] = await Promise.all([
    db
      .select({ id: user.id })
      .from(user)
      .where(sql`lower(${user.email}) = ${inviteEmail}`)
      .limit(1),
    getSession(),
  ]);

  const isMatchingSignedInUser =
    Boolean(session) &&
    session?.user.email.trim().toLowerCase() === inviteEmail;

  return (
    <StaffInviteForm
      token={trimmedToken}
      email={invite.email}
      hasExistingUser={Boolean(existingUser)}
      isMatchingSignedInUser={isMatchingSignedInUser}
      signedInEmail={session?.user.email ?? null}
    />
  );
}

export default function StaffInvitePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-64" />
            </CardHeader>
            <CardContent className="space-y-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </CardContent>
          </Card>
        </div>
      }
    >
      <StaffInviteLoader searchParams={searchParams} />
    </Suspense>
  );
}

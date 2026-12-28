"use client";

import { startTransition, useActionState, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, MailPlus } from "lucide-react";
import { toast } from "sonner";
import {
  createStaffInvite,
  revokeStaffInvite,
} from "@/actions/staff-invitations";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function StaffInviteFormCard() {
  const [state, formAction, isPending] = useActionState(
    createStaffInvite,
    null
  );
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!state?.inviteUrl) return;
    await navigator.clipboard.writeText(state.inviteUrl);
    setCopied(true);
    toast.success("Invitation link copied to clipboard.");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      <form
        action={(formData: FormData) => {
          startTransition(() => {
            formAction(formData);
          });
        }}
        className="flex flex-col gap-3 sm:flex-row sm:items-end"
      >
        <div className="flex-1 space-y-1.5">
          <Label htmlFor="invite-email">Staff Email Address</Label>
          <Input
            id="invite-email"
            name="email"
            type="email"
            placeholder="employee@simukuza.co.zw"
            required
          />
        </div>
        <Button type="submit" disabled={isPending}>
          <MailPlus className="mr-2 h-4 w-4" />
          {isPending ? "Sending Invite..." : "Send Staff Invite"}
        </Button>
      </form>

      {state?.status && state.status >= 400 ? (
        <Alert variant="destructive">
          <AlertTitle>Could not send invitation</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      {state?.status === 200 && state.inviteUrl ? (
        <Alert>
          <AlertTitle>{state.message}</AlertTitle>
          <AlertDescription className="space-y-2">
            {state.warning ? (
              <p className="text-amber-700">{state.warning}</p>
            ) : null}
            <p className="text-xs text-muted-foreground">
              Copy this one-time link now (it is only displayed once for
              security):
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                readOnly
                value={state.inviteUrl}
                className="font-mono text-xs"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCopy}
              >
                {copied ? (
                  <>
                    <Check className="mr-1.5 h-3.5 w-3.5" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="mr-1.5 h-3.5 w-3.5" />
                    Copy Link
                  </>
                )}
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      ) : null}
    </div>
  );
}

export function RevokeInviteButton({ inviteId }: { inviteId: string }) {
  const router = useRouter();
  const [isPending, startRevoke] = useTransition();

  return (
    <Button
      size="sm"
      variant="outline"
      disabled={isPending}
      onClick={() => {
        startRevoke(async () => {
          const result = await revokeStaffInvite(inviteId);
          if (result.status === 200) {
            toast.success(result.message);
            router.refresh();
          } else {
            toast.error(result.message);
          }
        });
      }}
    >
      {isPending ? "Revoking..." : "Revoke"}
    </Button>
  );
}

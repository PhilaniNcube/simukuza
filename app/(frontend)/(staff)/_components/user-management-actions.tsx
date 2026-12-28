"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { toggleUserBan, updateUserRole } from "@/actions/user-management";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ROLE_LABELS,
  USER_ROLES,
  isOwner,
  type UserRole,
} from "@/lib/permissions";

export function UserManagementActions({
  targetUserId,
  targetRole,
  targetBanned,
  actorUserId,
  actorRole,
}: {
  targetUserId: string;
  targetRole: UserRole;
  targetBanned: boolean;
  actorUserId: string;
  actorRole: UserRole;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const isSelf = targetUserId === actorUserId;
  const actorIsOwner = isOwner(actorRole);
  const canBan =
    !isSelf &&
    targetRole !== "owner" &&
    (actorIsOwner || targetRole !== "staff");
  const canChangeRole = actorIsOwner && !isSelf;

  const handleBanToggle = () => {
    startTransition(async () => {
      const result = await toggleUserBan(targetUserId, !targetBanned);
      if (result.status === 200) {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  };

  const handleRoleChange = (nextRole: string) => {
    startTransition(async () => {
      const result = await updateUserRole(targetUserId, nextRole as UserRole);
      if (result.status === 200) {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  };

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {canChangeRole ? (
        <Select
          defaultValue={targetRole}
          disabled={isPending}
          onValueChange={handleRoleChange}
        >
          <SelectTrigger className="h-8 w-[150px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {USER_ROLES.map((roleOption) => (
              <SelectItem key={roleOption} value={roleOption}>
                {ROLE_LABELS[roleOption]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : null}

      {canBan ? (
        <Button
          size="sm"
          variant={targetBanned ? "outline" : "destructive"}
          disabled={isPending}
          onClick={handleBanToggle}
        >
          {targetBanned ? "Lift Ban" : "Suspend"}
        </Button>
      ) : null}

      {!canBan && !canChangeRole ? (
        <span className="text-xs text-muted-foreground">
          {isSelf ? "You" : "Protected"}
        </span>
      ) : null}
    </div>
  );
}

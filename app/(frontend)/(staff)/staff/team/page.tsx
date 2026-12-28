import { Suspense } from "react";
import { connection } from "next/server";
import { RoleBadge } from "@/components/status-badges";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { requireRole } from "@/lib/auth-server";
import { getStaffTeamAndInvites } from "@/lib/fetchers/staff";
import {
  RevokeInviteButton,
  StaffInviteFormCard,
} from "../../_components/staff-team-manager";
import { UserManagementActions } from "../../_components/user-management-actions";

async function StaffTeamContent() {
  await connection();
  const [{ user: actor, role: actorRole }, { team, invitations }] =
    await Promise.all([requireRole(["owner"]), getStaffTeamAndInvites()]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Staff Team &amp; Invitations
        </h1>
        <p className="text-sm text-muted-foreground">
          Owner-only access. Staff accounts cannot be created through public
          sign-up — invite employees below using one-time links.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Invite a Simukuza Staff Member</CardTitle>
          <CardDescription>
            Invitations expire after 7 days and are locked to the invited email
            address.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <StaffInviteFormCard />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Current Owner &amp; Staff ({team.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Member</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {team.map((member) => (
                <TableRow key={member.id}>
                  <TableCell>
                    <p className="font-medium">{member.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {member.email}
                    </p>
                  </TableCell>
                  <TableCell>
                    <RoleBadge role={member.role} />
                  </TableCell>
                  <TableCell className="text-center">
                    {member.banned ? (
                      <Badge variant="destructive">Suspended</Badge>
                    ) : (
                      <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">
                        Active
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <UserManagementActions
                      targetUserId={member.id}
                      targetRole={member.role}
                      targetBanned={member.banned}
                      actorUserId={actor.id}
                      actorRole={actorRole}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Invitation History ({invitations.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {invitations.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No staff invitations have been sent yet.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Email</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Invited By</TableHead>
                  <TableHead>Expires</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invitations.map((invite) => {
                  const isExpired = invite.isExpired;
                  return (
                    <TableRow key={invite.id}>
                      <TableCell className="font-medium">
                        {invite.email}
                      </TableCell>
                      <TableCell>
                        {invite.status === "accepted" ? (
                          <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">
                            Accepted
                          </Badge>
                        ) : invite.status === "revoked" ? (
                          <Badge variant="secondary">Revoked</Badge>
                        ) : isExpired ? (
                          <Badge variant="destructive">Expired</Badge>
                        ) : (
                          <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">
                            Pending
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {invite.invitedByName || invite.invitedByEmail || "—"}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(invite.expires_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        {invite.status === "pending" && !isExpired ? (
                          <RevokeInviteButton inviteId={invite.id} />
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            —
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function StaffTeamPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      }
    >
      <StaffTeamContent />
    </Suspense>
  );
}

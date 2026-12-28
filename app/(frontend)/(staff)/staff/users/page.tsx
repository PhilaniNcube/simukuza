import { Suspense } from "react";
import { connection } from "next/server";
import { RoleBadge } from "@/components/status-badges";
import { Badge } from "@/components/ui/badge";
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
import { getAllUsersForStaff } from "@/lib/fetchers/staff";
import { isOwner } from "@/lib/permissions";
import { UserManagementActions } from "../../_components/user-management-actions";

async function StaffUsersList() {
  await connection();
  const [{ user: actor, role: actorRole }, users] = await Promise.all([
    requireRole(["staff", "owner"]),
    getAllUsersForStaff(),
  ]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Users</h1>
        <p className="text-sm text-muted-foreground">
          {isOwner(actorRole)
            ? "As site owner, you can manage roles and suspend any non-owner account."
            : "You can view accounts and suspend buyer, seller, or dealership accounts."}
        </p>
      </div>

      <div className="rounded-md border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Role</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((u) => (
              <TableRow key={u.id}>
                <TableCell>
                  <p className="font-medium">{u.name}</p>
                  <p className="text-xs text-muted-foreground">{u.email}</p>
                </TableCell>
                <TableCell>
                  <RoleBadge role={u.role} />
                </TableCell>
                <TableCell className="text-center">
                  {u.banned ? (
                    <Badge variant="destructive">Suspended</Badge>
                  ) : (
                    <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">
                      Active
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {new Date(u.createdAt).toLocaleDateString()}
                </TableCell>
                <TableCell className="text-right">
                  <UserManagementActions
                    targetUserId={u.id}
                    targetRole={u.role}
                    targetBanned={u.banned}
                    actorUserId={actor.id}
                    actorRole={actorRole}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

export default function StaffUsersPage() {
  return (
    <Suspense fallback={<Skeleton className="h-72 w-full" />}>
      <StaffUsersList />
    </Suspense>
  );
}

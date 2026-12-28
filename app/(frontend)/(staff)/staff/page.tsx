import { Suspense } from "react";
import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { connection } from "next/server";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole } from "@/lib/auth-server";
import { getStaffDashboardStats } from "@/lib/fetchers/staff";
import { isOwner } from "@/lib/permissions";

async function StaffOverviewContent() {
  await connection();
  const [{ role }, stats] = await Promise.all([
    requireRole(["staff", "owner"]),
    getStaffDashboardStats(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isOwner(role) ? "Owner Overview" : "Staff Operations"}
          </h1>
          <p className="text-sm text-muted-foreground">
            Monitor pending approvals, dealerships, listings, and platform users.
          </p>
        </div>
        <Button asChild>
          <Link href="/staff/new-car">
            <PlusCircle className="mr-2 h-4 w-4" />
            Add New Car
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Pending Car Approvals</CardDescription>
            <CardTitle className="text-3xl text-amber-700">
              {stats.pendingCars}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild size="sm" variant="outline">
              <Link href="/staff/approvals">Review Queue</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Pending Dealerships</CardDescription>
            <CardTitle className="text-3xl text-amber-700">
              {stats.pendingDealerships}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild size="sm" variant="outline">
              <Link href="/staff/dealerships">Verify Dealerships</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Live / Total Listings</CardDescription>
            <CardTitle className="text-3xl">
              {stats.publishedCars}{" "}
              <span className="text-sm font-normal text-muted-foreground">
                of {stats.totalCars}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild size="sm" variant="outline">
              <Link href="/staff/cars">Manage Cars</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Users</CardDescription>
            <CardTitle className="text-3xl">{stats.totalUsers}</CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild size="sm" variant="outline">
              <Link href="/staff/users">Manage Users</Link>
            </Button>
          </CardContent>
        </Card>

        {isOwner(role) ? (
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Staff Team & Invites</CardDescription>
              <CardTitle className="text-3xl">
                {stats.staffUsers}{" "}
                <span className="text-sm font-normal text-muted-foreground">
                  members · {stats.pendingInvites} pending
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Button asChild size="sm">
                <Link href="/staff/team">Invite / Manage Staff</Link>
              </Button>
            </CardContent>
          </Card>
        ) : null}
      </div>
    </div>
  );
}

export default function StaffDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <Skeleton className="h-12 w-64" />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        </div>
      }
    >
      <StaffOverviewContent />
    </Suspense>
  );
}

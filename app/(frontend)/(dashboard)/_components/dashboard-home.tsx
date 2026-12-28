import Link from "next/link";
import { DealershipStatusBadge } from "@/components/status-badges";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole } from "@/lib/auth-server";
import { getMyCars } from "@/lib/fetchers/cars";
import { getMyDealership } from "@/lib/fetchers/dealerships";
import { normalizeDealershipStatus } from "@/lib/permissions";

const DashboardHome = async () => {
  const [{ role }, myCars, dealership] = await Promise.all([
    requireRole(["seller", "dealership"]),
    getMyCars(),
    getMyDealership(),
  ]);

  const publishedCount = myCars.filter(
    (c) => c.listing_status === "published" && !c.sold
  ).length;
  const pendingCount = myCars.filter(
    (c) => c.listing_status === "pending_review"
  ).length;
  const rejectedCount = myCars.filter(
    (c) => c.listing_status === "rejected"
  ).length;
  const soldCount = myCars.filter((c) => c.sold).length;

  const dealershipStatus = dealership
    ? normalizeDealershipStatus(dealership.status)
    : null;

  return (
    <div className="space-y-6">
      {role === "dealership" ? (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="text-lg">
                  {dealership ? dealership.name : "Complete dealership setup"}
                </CardTitle>
                <CardDescription>
                  {dealership
                    ? dealershipStatus === "verified"
                      ? "Your dealership is verified. New listings go live immediately."
                      : dealershipStatus === "suspended"
                        ? "Your dealership is suspended. Contact Simukuza staff for assistance."
                        : "Your dealership profile is pending Simukuza verification. Listings submitted before verification require staff approval."
                    : "Register your dealership profile so Simukuza staff can verify your account."}
                </CardDescription>
              </div>
              {dealershipStatus ? (
                <DealershipStatusBadge status={dealershipStatus} />
              ) : null}
            </div>
          </CardHeader>
          <CardFooter>
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard/dealership">
                {dealership ? "Manage Dealership" : "Register Dealership"}
              </Link>
            </Button>
          </CardFooter>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Individual Seller Account</CardTitle>
            <CardDescription>
              New listings are reviewed by Simukuza staff before appearing
              publicly. Once live, edits you make stay published immediately.
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total My Cars</CardDescription>
            <CardTitle className="text-3xl">{myCars.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Live Listings</CardDescription>
            <CardTitle className="text-3xl text-emerald-700">
              {publishedCount}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Pending Approval</CardDescription>
            <CardTitle className="text-3xl text-amber-700">
              {pendingCount}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Sold / Rejected</CardDescription>
            <CardTitle className="text-3xl">
              {soldCount}{" "}
              <span className="text-sm font-normal text-muted-foreground">
                sold · {rejectedCount} rejected
              </span>
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/dashboard/new-car">Add New Car</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/dashboard/cars">View My Listings</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/dashboard/inquiries">View Inquiries</Link>
        </Button>
      </div>
    </div>
  );
};

export function DashboardHomeSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-32 w-full" />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    </div>
  );
}
export default DashboardHome;

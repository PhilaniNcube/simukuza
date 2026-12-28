import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { Building2, Car, LayoutDashboard, ShieldCheck } from "lucide-react";
import { upgradeToDealership, upgradeToSeller } from "@/actions/account-upgrade";
import { RoleBadge } from "@/components/status-badges";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { requireSession } from "@/lib/auth-server";
import { getMyInquiries, getMyReviews } from "@/lib/fetchers/account";
import { isSellerOrDealership, isStaffOrOwner } from "@/lib/permissions";

async function AccountOverviewContent() {
  await connection();
  const [{ user, role }, inquiries, reviews] = await Promise.all([
    requireSession(),
    getMyInquiries(),
    getMyReviews(),
  ]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>{user.name}</CardTitle>
              <CardDescription>{user.email}</CardDescription>
            </div>
            <RoleBadge role={role} />
          </div>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          {isStaffOrOwner(role) ? (
            <Button asChild>
              <Link href="/staff">
                <ShieldCheck className="mr-2 h-4 w-4" />
                Open Staff Portal
              </Link>
            </Button>
          ) : null}
          {isSellerOrDealership(role) ? (
            <Button asChild>
              <Link href="/dashboard">
                <LayoutDashboard className="mr-2 h-4 w-4" />
                Open Seller Dashboard
              </Link>
            </Button>
          ) : null}
          <Button asChild variant="outline">
            <Link href="/cars">Browse Vehicles</Link>
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">My Inquiries</CardTitle>
            <CardDescription>
              Messages you&apos;ve sent to sellers
            </CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <span className="text-3xl font-bold">{inquiries.length}</span>
            <Button asChild variant="outline" size="sm">
              <Link href="/account/inquiries">View Inquiries</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">My Reviews</CardTitle>
            <CardDescription>Reviews you&apos;ve submitted</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <span className="text-3xl font-bold">{reviews.length}</span>
            <Button asChild variant="outline" size="sm">
              <Link href="/account/reviews">View Reviews</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {role === "buyer" ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Want to sell a vehicle?</CardTitle>
            <CardDescription>
              Upgrade your account to list a personal car or manage a dealership
              on Simukuza.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <form action={upgradeToSeller}>
              <Button type="submit" variant="outline">
                <Car className="mr-2 h-4 w-4" />
                Become an Individual Seller
              </Button>
            </form>
            <form action={upgradeToDealership}>
              <Button type="submit">
                <Building2 className="mr-2 h-4 w-4" />
                Register a Dealership
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : null}

      {role === "seller" ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Running a dealership?</CardTitle>
            <CardDescription>
              Switch to a dealership account to manage one dealership profile
              and apply for verification.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={upgradeToDealership}>
              <Button type="submit" variant="outline">
                <Building2 className="mr-2 h-4 w-4" />
                Upgrade to Dealership
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <Skeleton className="h-36 w-full" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        </div>
      }
    >
      <AccountOverviewContent />
    </Suspense>
  );
}

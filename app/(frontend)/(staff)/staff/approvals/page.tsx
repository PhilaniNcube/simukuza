import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import {
  DealershipStatusBadge,
  RoleBadge,
} from "@/components/status-badges";
import { Button } from "@/components/ui/button";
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
import {
  getAllDealershipsForStaff,
  getPendingCarsForApproval,
} from "@/lib/fetchers/staff";
import { formatToUsd } from "@/lib/utils";
import {
  CarModerationControls,
  DealershipStatusControls,
} from "../../_components/staff-moderation-actions";

async function ApprovalsQueueContent() {
  await connection();
  const [pendingCars, pendingDealerships] = await Promise.all([
    getPendingCarsForApproval(),
    getAllDealershipsForStaff("pending"),
  ]);

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Pending Car Listings ({pendingCars.length})</CardTitle>
          <CardDescription>
            Individual sellers and unverified dealerships require staff approval
            before their cars appear publicly.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {pendingCars.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              All caught up — no car listings are awaiting review.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Vehicle</TableHead>
                  <TableHead>Seller</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pendingCars.map((car) => (
                  <TableRow key={car.id}>
                    <TableCell>
                      <Link
                        href={`/staff/cars/${car.id}`}
                        className="font-medium hover:underline"
                      >
                        {car.year} {car.make} {car.model}
                      </Link>
                      <p className="text-xs text-muted-foreground capitalize">
                        {car.condition.replace("_", " ")} ·{" "}
                        {car.mileage.toLocaleString()} km
                      </p>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <p className="text-sm font-medium">
                          {car.dealershipName || car.ownerName || "Unknown"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {car.ownerEmail}
                        </p>
                        <RoleBadge role={car.ownerRole} />
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatToUsd(car.price)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex flex-col items-end gap-2">
                        <Button asChild size="sm" variant="ghost">
                          <Link href={`/staff/cars/${car.id}`}>
                            Inspect / Edit
                          </Link>
                        </Button>
                        <CarModerationControls
                          carId={car.id}
                          status={car.listing_status}
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            Pending Dealership Verifications ({pendingDealerships.length})
          </CardTitle>
          <CardDescription>
            Verified dealerships can publish new listings immediately without
            manual review.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {pendingDealerships.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No dealerships are waiting for verification.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Dealership</TableHead>
                  <TableHead>Owner Account</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pendingDealerships.map((dealer) => (
                  <TableRow key={dealer.id}>
                    <TableCell>
                      <p className="font-medium">{dealer.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {dealer.email}
                        {dealer.location ? ` · ${dealer.location}` : ""}
                      </p>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm">{dealer.ownerName || "—"}</p>
                      <p className="text-xs text-muted-foreground">
                        {dealer.ownerEmail || "—"}
                      </p>
                    </TableCell>
                    <TableCell>
                      <DealershipStatusBadge status={dealer.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <DealershipStatusControls
                        dealershipId={dealer.id}
                        currentStatus={dealer.status}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function StaffApprovalsPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Approvals Queue</h1>
      <Suspense
        fallback={
          <div className="space-y-6">
            <Skeleton className="h-52 w-full" />
            <Skeleton className="h-52 w-full" />
          </div>
        }
      >
        <ApprovalsQueueContent />
      </Suspense>
    </div>
  );
}

import { Suspense } from "react";
import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { connection } from "next/server";
import { ListingStatusBadge, RoleBadge } from "@/components/status-badges";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getAllCarsForStaff } from "@/lib/fetchers/staff";
import { formatToUsd } from "@/lib/utils";
import { CarModerationControls } from "../../_components/staff-moderation-actions";

async function StaffCarsList({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await connection();
  const { status } = await searchParams;
  const cars = await getAllCarsForStaff(status);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button asChild size="sm" variant={!status ? "default" : "outline"}>
          <Link href="/staff/cars">All</Link>
        </Button>
        <Button
          asChild
          size="sm"
          variant={status === "pending_review" ? "default" : "outline"}
        >
          <Link href="/staff/cars?status=pending_review">Pending Review</Link>
        </Button>
        <Button
          asChild
          size="sm"
          variant={status === "published" ? "default" : "outline"}
        >
          <Link href="/staff/cars?status=published">Published</Link>
        </Button>
        <Button
          asChild
          size="sm"
          variant={status === "rejected" ? "default" : "outline"}
        >
          <Link href="/staff/cars?status=rejected">Rejected</Link>
        </Button>
      </div>

      <div className="rounded-md border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Vehicle</TableHead>
              <TableHead>Seller</TableHead>
              <TableHead className="text-right">Price</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="text-center">Availability</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cars.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-gray-500">
                  No cars match this filter.
                </TableCell>
              </TableRow>
            ) : (
              cars.map((car) => (
                <TableRow key={car.id}>
                  <TableCell>
                    <Link
                      href={`/staff/cars/${car.id}`}
                      className="font-medium hover:underline"
                    >
                      {car.year} {car.make} {car.model}
                    </Link>
                    {car.listing_status === "rejected" &&
                    car.rejection_reason ? (
                      <p className="mt-1 text-xs text-red-600">
                        {car.rejection_reason}
                      </p>
                    ) : null}
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <p className="text-sm font-medium">
                        {car.dealershipName || car.ownerName || "Unknown"}
                      </p>
                      <RoleBadge role={car.ownerRole} />
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    {formatToUsd(car.price)}
                  </TableCell>
                  <TableCell className="text-center">
                    <ListingStatusBadge status={car.listing_status} />
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant={car.sold ? "destructive" : "default"}>
                      {car.sold ? "Sold" : "In Stock"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex flex-col items-end gap-2">
                      <Button asChild size="sm" variant="ghost">
                        <Link href={`/staff/cars/${car.id}`}>Edit</Link>
                      </Button>
                      <CarModerationControls
                        carId={car.id}
                        status={car.listing_status}
                        sold={car.sold}
                        showDelete
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

export default function StaffCarsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold text-gray-900">All Vehicles</h1>
        <Button asChild size="sm">
          <Link href="/staff/new-car">
            <PlusCircle className="mr-2 h-4 w-4" />
            Add New Car
          </Link>
        </Button>
      </div>
      <Suspense fallback={<Skeleton className="h-72 w-full" />}>
        <StaffCarsList searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

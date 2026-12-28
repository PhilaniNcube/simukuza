import * as React from "react";
import Link from "next/link";
import { Pencil } from "lucide-react";
import { ListingStatusBadge } from "@/components/status-badges";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getMyCars } from "@/lib/fetchers/cars";
import { normalizeListingStatus } from "@/lib/permissions";
import { formatToUsd } from "@/lib/utils";
import { CarRowActions } from "./car-row-actions";

export function CarSalesTableSkeleton() {
  return (
    <div className="container py-10">
      <div className="space-y-3">
        <Skeleton className="h-10 w-full" />
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-12 w-full" />
        ))}
      </div>
    </div>
  );
}

export default async function CarSalesTable() {
  const cars = await getMyCars();

  return (
    <div className="space-y-4 py-6">
      <div className="flex justify-end">
        <Button asChild>
          <Link href="/dashboard/new-car">Add New Car</Link>
        </Button>
      </div>
      <Table>
        <TableCaption>
          {cars.length === 0
            ? "You haven't listed any vehicles yet."
            : "Your vehicle listings and approval status"}
        </TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Vehicle</TableHead>
            <TableHead>Year</TableHead>
            <TableHead className="text-right">Price</TableHead>
            <TableHead className="text-center">Approval Status</TableHead>
            <TableHead className="text-center">Availability</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {cars.map((car) => {
            const status = normalizeListingStatus(car.listing_status);
            return (
              <TableRow key={car.id}>
                <TableCell className="font-medium">
                  <div>
                    <Link
                      href={`/dashboard/cars/${car.id}`}
                      className="hover:underline"
                    >
                      {car.make} {car.model}
                    </Link>
                    {status === "rejected" && car.rejection_reason ? (
                      <p className="mt-1 text-xs text-red-600">
                        Reason: {car.rejection_reason}
                      </p>
                    ) : null}
                  </div>
                </TableCell>
                <TableCell>{car.year}</TableCell>
                <TableCell className="text-right">
                  {formatToUsd(car.price)}
                </TableCell>
                <TableCell className="text-center">
                  <ListingStatusBadge status={status} />
                </TableCell>
                <TableCell className="text-center">
                  <Badge variant={car.sold ? "destructive" : "default"}>
                    {car.sold ? "Sold" : "In Stock"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/dashboard/cars/${car.id}`}>
                        <Pencil className="mr-1 h-3.5 w-3.5" />
                        Edit
                      </Link>
                    </Button>
                    <CarRowActions
                      carId={car.id}
                      sold={car.sold}
                      listingStatus={status}
                    />
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}

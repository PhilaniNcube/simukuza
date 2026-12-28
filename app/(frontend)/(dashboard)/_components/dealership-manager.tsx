import Link from "next/link";
import {
  DealershipStatusBadge,
  ListingStatusBadge,
} from "@/components/status-badges";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getMyCars } from "@/lib/fetchers/cars";
import { getMyDealership } from "@/lib/fetchers/dealerships";
import {
  normalizeDealershipStatus,
  normalizeListingStatus,
} from "@/lib/permissions";
import { formatToUsd } from "@/lib/utils";
import DealershipForm from "../dashboard/dealership/_components/dealership-form";
import UpdateDealershipForm from "../dashboard/dealership/_components/update-dealership-form";
import { DeleteCarButton } from "./car-row-actions";

export async function DealershipManager() {
  const [dealership, myCars] = await Promise.all([
    getMyDealership(),
    getMyCars(),
  ]);

  return (
    <div>
      {dealership ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold">
                Update your dealership details
              </h2>
              <p className="text-sm text-muted-foreground">
                Each dealership account manages one dealership profile.
              </p>
            </div>
            <DealershipStatusBadge
              status={normalizeDealershipStatus(dealership.status)}
            />
          </div>
          <Separator />
          <div className="max-w-4xl py-4">
            <UpdateDealershipForm dealership={dealership} />
            <div className="mt-12 space-y-3">
              <h3 className="text-xl font-semibold">My cars</h3>
              <Separator />
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Make</TableHead>
                    <TableHead>Model</TableHead>
                    <TableHead>Year</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Sold</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {myCars.map((car) => (
                    <TableRow key={car.id}>
                      <TableCell>{car.make}</TableCell>
                      <TableCell>{car.model}</TableCell>
                      <TableCell>{car.year}</TableCell>
                      <TableCell>{formatToUsd(car.price)}</TableCell>
                      <TableCell>
                        <ListingStatusBadge
                          status={normalizeListingStatus(car.listing_status)}
                        />
                      </TableCell>
                      <TableCell>{car.sold ? "Yes" : "No"}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button asChild variant="outline" size="sm">
                            <Link href={`/dashboard/cars/${car.id}`}>Edit</Link>
                          </Button>
                          <DeleteCarButton carId={car.id} />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      ) : (
        <div>
          <h2 className="text-lg font-semibold">Register your dealership</h2>
          <p className="text-sm text-muted-foreground">
            Submit your dealership details for verification by Simukuza staff.
            Verified dealerships can publish vehicles immediately.
          </p>
          <Separator className="my-3" />
          <div className="max-w-4xl py-4">
            <DealershipForm />
          </div>
        </div>
      )}
    </div>
  );
}

export function DealershipManagerSkeleton() {
  return (
    <div>
      <Skeleton className="h-7 w-64" />
      <Skeleton className="mt-2 h-px w-full" />
      <div className="max-w-4xl space-y-4 py-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
        <Skeleton className="h-10 w-1/2 md:w-1/3" />
      </div>
    </div>
  );
}

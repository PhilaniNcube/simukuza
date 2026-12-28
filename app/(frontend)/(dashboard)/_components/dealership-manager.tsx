import { getMyDealership } from "@/lib/fetchers/dealerships";
import DealershipForm from "../dashboard/dealership/_components/dealership-form";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import UpdateDealershipForm from "../dashboard/dealership/_components/update-dealership-form";
import { getMyCars } from "@/lib/fetchers/cars";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { formatToUsd } from "@/lib/utils";
import Link from "next/link";

export async function DealershipManager() {
  const [dealership, myCars] = await Promise.all([
    getMyDealership(),
    getMyCars(),
  ]);

  return (
    <div>
      {dealership ? (
        <div>
          <h2>Update your dealership details</h2>
          <Separator />
          <div className="max-w-4xl py-4">
            <UpdateDealershipForm dealership={dealership} />
            <div className="mt-12">
              <h3 className="text-xl">My cars</h3>
              <Separator />
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableCell>Make</TableCell>
                    <TableCell>Model</TableCell>
                    <TableCell>Year</TableCell>
                    <TableCell>Price</TableCell>
                    <TableCell>Sold</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {myCars.map((car) => (
                    <TableRow key={car.id}>
                      <TableCell>{car.make}</TableCell>
                      <TableCell>{car.model}</TableCell>
                      <TableCell>{car.year}</TableCell>
                      <TableCell>{formatToUsd(car.price)}</TableCell>
                      <TableCell>{car.sold ? "Yes" : "No"}</TableCell>
                      <TableCell>
                        <Link href={`/dashboard/cars/${car.id}`}>
                          <Button variant="link" className="">
                            Edit
                          </Button>
                        </Link>
                        <Button className="">Delete</Button>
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
          <h2>Register your dealership</h2>
          <Separator />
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

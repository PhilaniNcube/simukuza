import { Suspense } from "react";
import { connection } from "next/server";
import { DealershipStatusBadge } from "@/components/status-badges";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getAllDealershipsForStaff } from "@/lib/fetchers/staff";
import { DealershipStatusControls } from "../../_components/staff-moderation-actions";

async function StaffDealershipsList() {
  await connection();
  const dealerships = await getAllDealershipsForStaff();

  return (
    <div className="rounded-md border bg-white">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Dealership</TableHead>
            <TableHead>Owner Account</TableHead>
            <TableHead className="text-center">Cars</TableHead>
            <TableHead className="text-center">Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {dealerships.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-gray-500">
                No dealerships have registered yet.
              </TableCell>
            </TableRow>
          ) : (
            dealerships.map((dealer) => (
              <TableRow key={dealer.id}>
                <TableCell>
                  <p className="font-medium">{dealer.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {dealer.email}
                    {dealer.contact_number
                      ? ` · ${dealer.contact_number}`
                      : ""}
                    {dealer.location ? ` · ${dealer.location}` : ""}
                  </p>
                </TableCell>
                <TableCell>
                  <p className="text-sm">{dealer.ownerName || "—"}</p>
                  <p className="text-xs text-muted-foreground">
                    {dealer.ownerEmail || "—"}
                  </p>
                </TableCell>
                <TableCell className="text-center">{dealer.carCount}</TableCell>
                <TableCell className="text-center">
                  <DealershipStatusBadge status={dealer.status} />
                </TableCell>
                <TableCell className="text-right">
                  <DealershipStatusControls
                    dealershipId={dealer.id}
                    currentStatus={dealer.status}
                  />
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

export default function StaffDealershipsPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Dealerships</h1>
      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <StaffDealershipsList />
      </Suspense>
    </div>
  );
}

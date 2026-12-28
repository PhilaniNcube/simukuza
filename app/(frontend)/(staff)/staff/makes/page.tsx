import { Suspense } from "react";
import { connection } from "next/server";
import { Skeleton } from "@/components/ui/skeleton";
import { getMakes } from "@/lib/fetchers/car-makes";
import { CarMakesManager } from "../../_components/car-makes-manager";

async function StaffMakesLoader() {
  await connection();
  const makes = await getMakes();
  return <CarMakesManager makes={makes} />;
}

export default function StaffMakesPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Car Makes</h1>
        <p className="text-sm text-muted-foreground">
          Manage the manufacturer catalog used when sellers add new vehicles.
        </p>
      </div>
      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <StaffMakesLoader />
      </Suspense>
    </div>
  );
}

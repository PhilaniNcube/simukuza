import { Skeleton } from "@/components/ui/skeleton";
import { getMakes } from "@/lib/fetchers/car-makes";
import CarFilter from "./car-filter";

export async function CarFilterWithMakes() {
  const makes = await getMakes();

  return <CarFilter makes={makes} />;
}

export function CarFilterSkeleton() {
  return (
    <div className="max-w-xs relative isolate py-3 w-full px-3">
      <div className="sticky top-24 space-y-4">
        <Skeleton className="h-6 w-48" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-9 w-full" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-9 w-full" />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
        <div className="flex justify-between gap-2">
          <Skeleton className="h-8 flex-1" />
          <Skeleton className="h-8 flex-1" />
          <Skeleton className="h-8 flex-1" />
        </div>
        <Skeleton className="h-9 w-full" />
      </div>
    </div>
  );
}

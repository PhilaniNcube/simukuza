import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getCarWithImages } from "@/lib/fetchers/cars";
import CarDetails from "./car-detail";

export async function CarDetailsLoader({ id }: { id: number }) {
  const car = await getCarWithImages(id);

  if (!car) {
    return <div>Car not found</div>;
  }

  return <CarDetails car={car} />;
}

export function CarDetailsSkeleton() {
  return (
    <Card className="w-full max-w-7xl mx-auto mt-7">
      <CardContent className="p-6">
        <div className="grid md:grid-cols-2 gap-6">
          <Skeleton className="aspect-video w-full rounded-lg" />
          <div className="space-y-6">
            <Skeleton className="h-9 w-2/3" />
            <Skeleton className="h-10 w-1/2" />
            <div className="space-y-2">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
            <div className="flex justify-between gap-3">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-24" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-6 w-28" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-1/3" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

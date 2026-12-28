import { Skeleton } from "@/components/ui/skeleton";
import { getCarsWithImages } from "@/lib/fetchers/cars";
import CarCard from "./car-card";

const MainCarsList = async () => {
  const { cars, carImages } = await getCarsWithImages();

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {cars.map((car) => (
        <CarCard
          key={car.id}
          car={car}
          carImages={carImages.filter((image) => image.car_id === car.id)}
        />
      ))}
    </div>
  );
};

export function MainCarsListSkeleton() {
  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl bg-white shadow-lg"
        >
          <Skeleton className="aspect-video w-full rounded-none" />
          <div className="space-y-3 p-4">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-4 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default MainCarsList;

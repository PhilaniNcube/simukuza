import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { searchCars } from "@/lib/fetchers/cars";
import { getPublicImageUrl } from "@/lib/storage";
import { formatDistance, formatToUsd } from "@/lib/utils";
import type { SearchParams } from "@/utils/types";
import { Clock1, CogIcon, FuelIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

type ResolvedSearchParams = Awaited<SearchParams>;

export async function CarSearchResults({
  searchParams,
}: {
  searchParams: ResolvedSearchParams;
}) {
  const minPrice = Array.isArray(searchParams.min_price)
    ? searchParams.min_price[0]
    : searchParams.min_price || "";

  const maxPrice = Array.isArray(searchParams.max_price)
    ? searchParams.max_price[0]
    : searchParams.max_price || "1000000";

  const minMileage = Array.isArray(searchParams.min_mileage)
    ? searchParams.min_mileage[0]
    : searchParams.min_mileage || "0";

  const maxMileage = Array.isArray(searchParams.max_mileage)
    ? searchParams.max_mileage[0]
    : searchParams.max_mileage || "1000000";

  const minYear = Array.isArray(searchParams.min_year)
    ? searchParams.min_year[0]
    : searchParams.min_year || "0";

  const maxYear = Array.isArray(searchParams.max_year)
    ? searchParams.max_year[0]
    : searchParams.max_year || "2023";

  const make = Array.isArray(searchParams.make)
    ? searchParams.make[0].toLowerCase()
    : searchParams.make?.toLowerCase() || "";

  const model = Array.isArray(searchParams.model)
    ? searchParams.model[0].toLowerCase()
    : searchParams.model?.toLowerCase() || "";

  const condition = Array.isArray(searchParams.condition)
    ? searchParams.condition[0]
    : searchParams.condition;

  const cars = await searchCars(
    minPrice,
    maxPrice,
    minMileage,
    maxMileage,
    minYear,
    maxYear,
    make.toLowerCase(),
    model.toLowerCase(),
    condition
  );

  if (cars.length === 0) {
    return <div>No cars found</div>;
  }

  return (
    <div className="p-3">
      <div className="grid sm:grid-cols-2 gap-4 lg:grid-cols-3 ">
        {cars.map((car) => {
          const imageUrl = getPublicImageUrl(
            car.car_images[0]?.image_url ?? "/images/featured_listings.svg"
          );

          return (
            <Link
              className="w-full @container"
              href={`/cars/${car.id}`}
              key={car.id}
            >
              <Card className="w-full rounded-xl overflow-hidden relative hover:shadow-xl">
                <div className="aspect-video relative overflow-hidden">
                  <Image
                    src={imageUrl}
                    alt={car.make}
                    width={500}
                    height={500}
                    className="aspect-video w-full object-cover hover:scale-110 transition-all duration-300"
                  />
                </div>

                <CardContent className="w-full py-3">
                  <h2 className="text-lg">
                    {car.year} {car.make} {car.model}{" "}
                    <span className="text-xs text-darkgrey">
                      ({car.capacity}L)
                    </span>
                  </h2>
                  <p className="text-xl italic text-accent font-bold ">
                    {formatToUsd(car.price)}
                  </p>
                  <Separator className="my-2" />
                  <div className="flex flex-wrap text-xs text-accent items-center justify-between">
                    <span>
                      <Clock1 size={16} className="inline-block mr-1" />
                      {formatDistance(car.mileage!)}{" "}
                    </span>
                    <span className="capitalize">
                      <CogIcon size={16} className="inline-block mr-1" />
                      {car.transmission}
                    </span>
                    <span className="capitalize">
                      <FuelIcon size={16} className="inline-block mr-1" />
                      {car.engine_type}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function CarSearchResultsSkeleton() {
  return (
    <div className="p-3">
      <div className="grid sm:grid-cols-2 gap-4 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-xl bg-white shadow-sm"
          >
            <Skeleton className="aspect-video w-full rounded-none" />
            <div className="space-y-3 p-4">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-4 w-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

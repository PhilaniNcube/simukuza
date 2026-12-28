import { Skeleton } from "@/components/ui/skeleton";
import { getCarsWithImages } from "@/lib/fetchers/cars";
import FeaturedCarCarousel from "./car-carousel";
import Image from "next/image";

export function FeaturedCarsHeader() {
  return (
    <div className="flex justify-start">
      <Image
        alt="Featured Listings"
        src="/images/featured_listings.svg"
        className="w-full object-cover"
        width={1920}
        height={40}
      />
      <div className="flex relative bg-white w-full  border-b-[1px] border-b-accent ">
        <div className="flex w-full justify-end"></div>
      </div>
    </div>
  );
}

export async function FeaturedCars() {
  const { cars, carImages } = await getCarsWithImages(3);

  return <FeaturedCarCarousel data={cars} carImages={carImages} />;
}

export function FeaturedCarsSkeleton() {
  return (
    <div className="py-12">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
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
      </div>
    </div>
  );
}

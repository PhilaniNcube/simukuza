import AddCarFeature from "@/app/(frontend)/(dashboard)/_components/add-car-feature";
import UpdateCarForm from "@/app/(frontend)/(dashboard)/_components/update-car-form";
import ImageUpload from "@/app/(frontend)/(dashboard)/_components/upload-image";
import { Skeleton } from "@/components/ui/skeleton";
import { getMakes } from "@/lib/fetchers/car-makes";
import { getCar, getCarImages } from "@/lib/fetchers/cars";
import { getCarFeatures } from "@/lib/fetchers/features";

export async function CarEditor({ id }: { id: number }) {
  const [car, makes, images, features] = await Promise.all([
    getCar(id),
    getMakes(),
    getCarImages(id),
    getCarFeatures(id),
  ]);

  if (!car) {
    return (
      <div>
        <h1 className="text-lg font-semibold text-gray-800">Car not found</h1>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-lg font-semibold text-gray-800">
        {car.make} {car.model}
      </h1>
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <UpdateCarForm car={car} makes={makes} />
          <AddCarFeature car_id={id} features={features} />
        </div>
        <div className="col-span-1">
          <ImageUpload car_id={id} images={images} />
        </div>
      </div>
    </div>
  );
}

export function CarEditorSkeleton() {
  return (
    <div>
      <Skeleton className="mb-4 h-7 w-56" />
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="max-w-4xl rounded-lg bg-white p-6 shadow-md space-y-4">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Skeleton className="h-9 w-full" />
              <Skeleton className="h-9 w-full" />
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Skeleton className="h-9 w-full" />
              <Skeleton className="h-9 w-full" />
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Skeleton className="h-9 w-full" />
              <Skeleton className="h-9 w-full" />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Skeleton className="h-9 w-full" />
              <Skeleton className="h-9 w-full" />
              <Skeleton className="h-9 w-full" />
            </div>
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-10 w-48" />
          </div>
          <div className="rounded-lg bg-white p-6 shadow-md space-y-4">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
        <div className="col-span-1">
          <div className="mx-auto mt-8 w-full max-w-md rounded-lg bg-white p-6 shadow-md space-y-4">
            <Skeleton className="h-7 w-40" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

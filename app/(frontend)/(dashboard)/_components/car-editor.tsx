import Link from "next/link";
import AddCarFeature from "@/app/(frontend)/(dashboard)/_components/add-car-feature";
import UpdateCarForm from "@/app/(frontend)/(dashboard)/_components/update-car-form";
import ImageUpload from "@/app/(frontend)/(dashboard)/_components/upload-image";
import { ListingStatusBadge } from "@/components/status-badges";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getMakes } from "@/lib/fetchers/car-makes";
import { getCarImages, getMyCar } from "@/lib/fetchers/cars";
import { getCarFeatures } from "@/lib/fetchers/features";
import { normalizeListingStatus } from "@/lib/permissions";
import { ResubmitListingButton } from "./car-row-actions";

export async function CarEditor({
  id,
  backHref = "/dashboard/cars",
}: {
  id: number;
  backHref?: string;
}) {
  const [car, makes, images, features] = await Promise.all([
    getMyCar(id),
    getMakes(),
    getCarImages(id),
    getCarFeatures(id),
  ]);

  if (!car) {
    return (
      <div className="space-y-3">
        <h1 className="text-lg font-semibold text-gray-800">
          Car not found or you do not have permission to edit it
        </h1>
        <Button asChild variant="outline" size="sm">
          <Link href={backHref}>Back to Cars</Link>
        </Button>
      </div>
    );
  }

  const listingStatus = normalizeListingStatus(car.listing_status);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-lg font-semibold text-gray-800">
          {car.year} {car.make} {car.model}
        </h1>
        <ListingStatusBadge status={listingStatus} />
      </div>

      {listingStatus === "pending_review" ? (
        <Alert>
          <AlertTitle>Pending Simukuza Staff Approval</AlertTitle>
          <AlertDescription>
            This listing is hidden from public buyers until a Simukuza staff
            member approves it. You can still upload photos and add features
            while waiting.
          </AlertDescription>
        </Alert>
      ) : null}

      {listingStatus === "rejected" ? (
        <Alert variant="destructive">
          <AlertTitle>Listing Rejected</AlertTitle>
          <AlertDescription className="space-y-3">
            <p>
              {car.rejection_reason ||
                "Please update the listing details and resubmit for review."}
            </p>
            <ResubmitListingButton carId={car.id} />
          </AlertDescription>
        </Alert>
      ) : null}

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

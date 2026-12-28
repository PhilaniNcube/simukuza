import { Suspense } from "react";
import { connection } from "next/server";
import {
  CarEditor,
  CarEditorSkeleton,
} from "@/app/(frontend)/(dashboard)/_components/car-editor";
import { getCar } from "@/lib/fetchers/cars";
import { normalizeListingStatus } from "@/lib/permissions";
import { CarModerationControls } from "../../../_components/staff-moderation-actions";

async function StaffCarEditorLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const carId = Number(id);
  const car = await getCar(carId);

  return (
    <div className="space-y-6">
      {car ? (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border bg-white p-4">
          <div>
            <p className="text-sm font-medium">Staff Moderation Controls</p>
            <p className="text-xs text-muted-foreground">
              Approve, reject, mark sold, or remove this listing directly.
            </p>
          </div>
          <CarModerationControls
            carId={car.id}
            status={normalizeListingStatus(car.listing_status)}
            sold={car.sold}
            showDelete
          />
        </div>
      ) : null}
      <CarEditor id={carId} backHref="/staff/cars" />
    </div>
  );
}

export default function StaffCarDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<CarEditorSkeleton />}>
      <StaffCarEditorLoader params={params} />
    </Suspense>
  );
}

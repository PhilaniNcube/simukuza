import { Suspense } from "react";
import { connection } from "next/server";
import NewCarForm, {
  NewCarFormSkeleton,
} from "@/app/(frontend)/(dashboard)/_components/new-car-form";
import { requireRole } from "@/lib/auth-server";
import { getMakes } from "@/lib/fetchers/car-makes";

async function StaffNewCarFormLoader() {
  await connection();
  await requireRole(["staff", "owner"]);
  const makes = await getMakes();

  return <NewCarForm makes={makes} />;
}

export default function StaffNewCarPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Add New Vehicle</h1>
        <p className="text-sm text-muted-foreground">
          Vehicles listed by Simukuza staff or the site owner publish live
          immediately. Upload photos right here — after saving, you&apos;ll be
          taken to the editor to manage additional photos and features.
        </p>
      </div>
      <Suspense fallback={<NewCarFormSkeleton />}>
        <StaffNewCarFormLoader />
      </Suspense>
    </div>
  );
}

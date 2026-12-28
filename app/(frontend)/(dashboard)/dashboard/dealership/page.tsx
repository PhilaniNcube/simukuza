import { Suspense } from "react";
import { connection } from "next/server";
import {
  DealershipManager,
  DealershipManagerSkeleton,
} from "@/app/(frontend)/(dashboard)/_components/dealership-manager";
import { requireRole } from "@/lib/auth-server";

async function DealershipGateAndContent() {
  await connection();
  // Restrict dealership management strictly to dealership accounts.
  await requireRole(["dealership"]);
  return <DealershipManager />;
}

const DealershipPage = () => {
  return (
    <Suspense fallback={<DealershipManagerSkeleton />}>
      <DealershipGateAndContent />
    </Suspense>
  );
};
export default DealershipPage;

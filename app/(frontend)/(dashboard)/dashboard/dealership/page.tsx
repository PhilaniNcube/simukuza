import { Suspense } from "react";
import {
  DealershipManager,
  DealershipManagerSkeleton,
} from "@/app/(frontend)/(dashboard)/_components/dealership-manager";

const page = () => {
  return (
    <Suspense fallback={<DealershipManagerSkeleton />}>
      <DealershipManager />
    </Suspense>
  );
};
export default page;

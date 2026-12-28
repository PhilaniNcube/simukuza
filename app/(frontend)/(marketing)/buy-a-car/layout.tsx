import { ReactNode, Suspense } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  CarFilterSkeleton,
  CarFilterWithMakes,
} from "../_components/car-filter-loader";

const ConditionPageLayout = ({ children }: { children: ReactNode }) => {
  return (
    <div className="pt-36 pb-6 ">
      <div className="max-w-7xl relative  mx-auto flex flex-col md:flex-row gap-4">
        <Suspense fallback={<CarFilterSkeleton />}>
          <CarFilterWithMakes />
        </Suspense>
        <ScrollArea className="flex-1 h-[calc(100vh-9rem)] mx-4 lg:mx-0">
          {children}
        </ScrollArea>
      </div>
    </div>
  );
};
export default ConditionPageLayout;

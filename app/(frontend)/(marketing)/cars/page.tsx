import { Suspense } from "react";
import MainCarsList, {
  MainCarsListSkeleton,
} from "../_components/main-cars-list";

const CarsPage = () => {
  return (
    <div className="py-24">
      <div className="max-w-7xl mx-auto px-4">
        <h1 className="text-center font-semibold text-xl md:text-2xl lg:text-3xl py-10">
          Cars On Sale
        </h1>
        <Suspense fallback={<MainCarsListSkeleton />}>
          <MainCarsList />
        </Suspense>
      </div>
    </div>
  );
};
export default CarsPage;

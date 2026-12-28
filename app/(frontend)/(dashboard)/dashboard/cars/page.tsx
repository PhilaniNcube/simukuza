import { Suspense } from "react";
import CarSalesTable, {
  CarSalesTableSkeleton,
} from "../../_components/car-list";

const CarsPage = () => {
  return (
    <div>
      <h1 className="text-lg font-semibold text-gray-800">Cars</h1>
      <Suspense fallback={<CarSalesTableSkeleton />}>
        <CarSalesTable />
      </Suspense>
    </div>
  );
};
export default CarsPage;

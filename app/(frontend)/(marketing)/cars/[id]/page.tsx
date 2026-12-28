import { Suspense } from "react";
import {
  CarDetailsLoader,
  CarDetailsSkeleton,
} from "../../_components/car-details-loader";

const CarPage = ({ params }: { params: Promise<{ id: string }> }) => {
  return (
    <div className="mx-auto max-w-7xl px-4 py-24">
      <Suspense fallback={<CarDetailsSkeleton />}>
        {params.then(({ id }) => (
          <CarDetailsLoader id={Number(id)} />
        ))}
      </Suspense>
    </div>
  );
};
export default CarPage;

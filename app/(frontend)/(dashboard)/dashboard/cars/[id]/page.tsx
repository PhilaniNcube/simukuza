import { Suspense } from "react";
import {
  CarEditor,
  CarEditorSkeleton,
} from "@/app/(frontend)/(dashboard)/_components/car-editor";

const CarPage = ({ params }: { params: Promise<{ id: string }> }) => {
  return (
    <Suspense fallback={<CarEditorSkeleton />}>
      {params.then(({ id }) => (
        <CarEditor id={Number(id)} />
      ))}
    </Suspense>
  );
};
export default CarPage;

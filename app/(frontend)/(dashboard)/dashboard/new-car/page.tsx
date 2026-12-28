import { Suspense } from "react";
import { getMakes } from "@/lib/fetchers/car-makes";
import NewCarForm, {
  NewCarFormSkeleton,
} from "../../_components/new-car-form";

async function NewCarFormLoader() {
  const makes = await getMakes();

  return <NewCarForm makes={makes} />;
}

const NewCarPage = () => {
  return (
    <div>
      <h1 className="text-lg font-semibold text-gray-800">Create New Car</h1>
      <div>
        <Suspense fallback={<NewCarFormSkeleton />}>
          <NewCarFormLoader />
        </Suspense>
      </div>
    </div>
  );
};
export default NewCarPage;

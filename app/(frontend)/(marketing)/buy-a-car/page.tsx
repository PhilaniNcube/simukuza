import { Suspense } from "react";
import type { SearchParams } from "@/utils/types";
import {
  CarSearchResults,
  CarSearchResultsSkeleton,
} from "./_components/car-search-results";

const ConditionsPage = (props: { searchParams: SearchParams }) => {
  return (
    <Suspense fallback={<CarSearchResultsSkeleton />}>
      {props.searchParams.then((searchParams) => (
        <CarSearchResults searchParams={searchParams} />
      ))}
    </Suspense>
  );
};
export default ConditionsPage;

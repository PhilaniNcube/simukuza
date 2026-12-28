import { Suspense } from "react";
import DashboardHome, {
  DashboardHomeSkeleton,
} from "../_components/dashboard-home";

const DashboardHomePage = () => {
  return (
    <div className="w-full">
      <Suspense fallback={<DashboardHomeSkeleton />}>
        <DashboardHome />
      </Suspense>
    </div>
  );
};
export default DashboardHomePage;

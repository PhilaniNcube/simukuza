import { cn } from "@/lib/utils";
import Link from "next/link";
import { ReactNode, Suspense } from "react";
import { ActiveItemFlag } from "./active-item-flag";

const DashboardItem = ({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) => {
  return (
    <Link
      href={href}
      className={cn("inline-flex items-center [&:has([data-active])]:font-bold")}
    >
      {children}
      <Suspense fallback={null}>
        <ActiveItemFlag href={href} />
      </Suspense>
    </Link>
  );
};
export default DashboardItem;

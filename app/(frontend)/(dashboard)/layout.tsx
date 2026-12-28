import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";
import { AppSidebar } from "@/components/app-sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole } from "@/lib/auth-server";

async function DashboardAuthGate() {
  await connection();
  await requireRole(["seller", "dealership"]);
  return null;
}

async function DashboardSidebarLoader() {
  await connection();
  const { user, role } = await requireRole(["seller", "dealership"]);
  return (
    <AppSidebar
      role={role}
      user={{ name: user.name, email: user.email }}
    />
  );
}

const DashboardLayout = ({ children }: { children: ReactNode }) => {
  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "19rem",
        } as React.CSSProperties
      }
    >
      <Suspense fallback={null}>
        <DashboardAuthGate />
      </Suspense>
      <Suspense
        fallback={
          <div className="hidden w-[19rem] shrink-0 p-4 md:block">
            <Skeleton className="h-full w-full rounded-lg" />
          </div>
        }
      >
        <DashboardSidebarLoader />
      </Suspense>
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden md:block">
                <BreadcrumbLink href="/dashboard">
                  Seller Dashboard
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="hidden md:block" />
              <BreadcrumbItem>
                <BreadcrumbPage>Inventory</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
};
export default DashboardLayout;

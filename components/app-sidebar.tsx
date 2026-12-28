import * as React from "react";
import Link from "next/link";
import { Car, ExternalLink, LogOut } from "lucide-react";
import { logout } from "@/actions/logout";
import DashboardItem from "@/app/(frontend)/(dashboard)/_components/dashboard-item";
import { RoleBadge } from "@/components/status-badges";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import type { UserRole } from "@/lib/permissions";

type AppSidebarProps = React.ComponentProps<typeof Sidebar> & {
  role?: UserRole;
  user?: {
    name: string;
    email: string;
  };
};

export function AppSidebar({
  role = "seller",
  user,
  ...props
}: AppSidebarProps) {
  const navMain = [
    {
      title: "Dashboard",
      url: "/dashboard",
      items: [
        {
          title: "New Car",
          url: "/dashboard/new-car",
        },
      ],
    },
    ...(role === "dealership"
      ? [
          {
            title: "Dealership",
            url: "/dashboard/dealership",
          },
        ]
      : []),
    {
      title: "My Cars",
      url: "/dashboard/cars",
    },
    {
      title: "Inquiries",
      url: "/dashboard/inquiries",
    },
  ];

  return (
    <Sidebar variant="floating" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href="/dashboard">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <Car className="size-4" />
                </div>
                <div className="flex flex-col gap-0.5 leading-none">
                  <span className="font-semibold">Simukuza Automotive</span>
                  <span className="text-xs text-muted-foreground">
                    Seller Portal
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu className="gap-2">
            {navMain.map((item) => (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton asChild>
                  <DashboardItem href={item.url}>{item.title}</DashboardItem>
                </SidebarMenuButton>
                {item.items?.length ? (
                  <SidebarMenuSub className="ml-0 border-l-0 px-1.5">
                    {item.items.map((subItem) => (
                      <SidebarMenuSubItem key={subItem.title}>
                        <SidebarMenuSubButton asChild>
                          <DashboardItem href={subItem.url}>
                            {subItem.title}
                          </DashboardItem>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                ) : null}
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="gap-2 border-t p-3">
        {user ? (
          <div className="space-y-1.5 px-1">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <RoleBadge role={role} />
            </div>
            <p className="truncate text-xs text-muted-foreground">
              {user.email}
            </p>
          </div>
        ) : null}
        <div className="flex flex-col gap-1.5">
          <Button asChild variant="outline" size="sm" className="justify-start">
            <Link href="/">
              <ExternalLink className="mr-2 h-3.5 w-3.5" />
              Back to Storefront
            </Link>
          </Button>
          <form action={logout}>
            <Button
              type="submit"
              variant="ghost"
              size="sm"
              className="w-full justify-start text-red-600 hover:bg-red-50 hover:text-red-700"
            >
              <LogOut className="mr-2 h-3.5 w-3.5" />
              Sign Out
            </Button>
          </form>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

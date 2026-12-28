import * as React from "react";
import Link from "next/link";
import {
  Building2,
  Car,
  CheckSquare,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  PlusCircle,
  ShieldCheck,
  Tags,
  UserPlus,
  Users,
} from "lucide-react";
import { logout } from "@/actions/logout";
import DashboardItem from "@/app/(frontend)/(dashboard)/_components/dashboard-item";
import { RoleBadge } from "@/components/status-badges";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { isOwner, type UserRole } from "@/lib/permissions";

type StaffSidebarProps = React.ComponentProps<typeof Sidebar> & {
  role: UserRole;
  user: {
    name: string;
    email: string;
  };
};

export function StaffSidebar({ role, user, ...props }: StaffSidebarProps) {
  const navItems = [
    { title: "Overview", url: "/staff", icon: LayoutDashboard },
    { title: "Approvals Queue", url: "/staff/approvals", icon: CheckSquare },
    { title: "All Cars", url: "/staff/cars", icon: Car },
    { title: "Add New Car", url: "/staff/new-car", icon: PlusCircle },
    { title: "Dealerships", url: "/staff/dealerships", icon: Building2 },
    { title: "Car Makes", url: "/staff/makes", icon: Tags },
    { title: "Users", url: "/staff/users", icon: Users },
    ...(isOwner(role)
      ? [{ title: "Staff Team & Invites", url: "/staff/team", icon: UserPlus }]
      : []),
  ];

  return (
    <Sidebar variant="floating" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href="/staff">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-pink-600 text-white">
                  <ShieldCheck className="size-4" />
                </div>
                <div className="flex flex-col gap-0.5 leading-none">
                  <span className="font-semibold">Simukuza Staff</span>
                  <span className="text-xs text-muted-foreground">
                    {isOwner(role) ? "Owner Console" : "Operations Portal"}
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Platform Operations</SidebarGroupLabel>
          <SidebarMenu className="gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton asChild>
                    <DashboardItem href={item.url}>
                      <span className="flex items-center gap-2">
                        <Icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </span>
                    </DashboardItem>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Content & Site</SidebarGroupLabel>
          <SidebarMenu className="gap-1">
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link href="/admin">
                  <FileText className="h-4 w-4" />
                  <span>Payload CMS</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link href="/">
                  <ExternalLink className="h-4 w-4" />
                  <span>Public Storefront</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="gap-2 border-t p-3">
        <div className="space-y-1.5 px-1">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <RoleBadge role={role} />
          </div>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        </div>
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
      </SidebarFooter>
    </Sidebar>
  );
}

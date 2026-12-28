"use client";

import * as React from "react";
import Link from "next/link";

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { Button } from "@/components/ui/button";
import { logout } from "@/actions/logout";
import {  UserCircle, UserX } from "lucide-react";
import type { SessionUser } from "@/utils/types";

const DesktopMenu = ({user}:{user:SessionUser|null}) => {
  return (
    <NavigationMenu>
      <NavigationMenuList className="flex items-center space-x-4">
        <NavigationMenuItem className="bg-black">
          <NavigationMenuTrigger className="bg-black hover:bg-white text-white hover:text-black">
            Buy A Car
          </NavigationMenuTrigger>
          <NavigationMenuContent className="">
            <div className="px-6 py-4 min-w-[400px] flex flex-col space-y-2">
              <NavigationMenuLink asChild>
                <Link href="/buy-a-car?condition=new&make=&model=&min_year=0&max_year=2025&min_price=0&max_price=1000000&min_mileage=0&max_mileage=1000000">
                  New Cars
                </Link>
              </NavigationMenuLink>
              <NavigationMenuLink asChild>
                <Link href="/buy-a-car?condition=used">Used Cars</Link>
              </NavigationMenuLink>
              <NavigationMenuLink asChild>
                <Link href="/buy-a-car?condition=recent_import">
                  Recent Import
                </Link>
              </NavigationMenuLink>
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem className="bg-black">
          <NavigationMenuTrigger className="bg-black hover:bg-white text-white hover:text-black">
            Car Specials
          </NavigationMenuTrigger>
          <NavigationMenuContent className="">
            <div className="px-6 py-4 min-w-[400px] flex flex-col space-y-2">
              <NavigationMenuLink asChild>
                <Link href="/cars/condition/commercial">Commercial Cars</Link>
              </NavigationMenuLink>
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem className="bg-black">
          <NavigationMenuTrigger className="bg-black hover:bg-white text-white hover:text-black">
            Services
          </NavigationMenuTrigger>
          <NavigationMenuContent className="">
            <div className="px-6 py-4 min-w-[400px] flex flex-col space-y-2">
              <NavigationMenuLink asChild>
                <Link href="/services/car_finance">Car Finance</Link>
              </NavigationMenuLink>
              <NavigationMenuLink asChild>
                <Link href="/services/car_insurance">Car Insurance</Link>
              </NavigationMenuLink>
              <NavigationMenuLink asChild>
                <Link href="/services/car_service">Car Service</Link>
              </NavigationMenuLink>

              <NavigationMenuLink asChild>
                <Link href="/services/help">Help &amp; Advice</Link>
              </NavigationMenuLink>
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem className="bg-black ">
          <NavigationMenuLink asChild>
            <Link href="/customers/sell_my_car">Sell My Car</Link>
          </NavigationMenuLink>
        </NavigationMenuItem>
        <NavigationMenuItem className="bg-black ">
          <NavigationMenuLink asChild>
            <Link href="/services/ratings">News &amp; Reviews</Link>
          </NavigationMenuLink>
        </NavigationMenuItem>

        {user ? (
          <NavigationMenuItem className="ml-4">
            <form action={logout}>
              <Button
                type="submit"
                variant="outline"
                className="w-full bg-transparent focus:bg-black text-white border-white text-left px-6 py-4  hover:bg-white hover:text-black"
              >
                Logout
                <UserX className="inline-block ml-2" />
              </Button>
            </form>
          </NavigationMenuItem>
        ) : (
          <NavigationMenuItem>
            <Button
              asChild
              className="bg-transparent focus:bg-black text-white border-white hover:text-white hover:border-white font-light"
              variant="outline"
            >
              <Link href="/login">
                Login
                <UserCircle className="inline-block ml-2" />
              </Link>
            </Button>
          </NavigationMenuItem>
        )}
      </NavigationMenuList>
    </NavigationMenu>
  );
};
export default DesktopMenu;



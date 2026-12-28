export type NavIconName =
  | "car"
  | "sparkles"
  | "history"
  | "ship"
  | "landmark"
  | "shield"
  | "wrench"
  | "repeat"
  | "help";

export type NavChildItem = {
  label: string;
  href: string;
  description: string;
  icon: NavIconName;
};

export type NavGroupItem = {
  type: "group";
  id: string;
  label: string;
  matchPrefixes: readonly string[];
  children: readonly NavChildItem[];
};

export type NavDirectItem = {
  type: "link";
  id: string;
  label: string;
  href: string;
  matchPrefixes?: readonly string[];
};

export type PrimaryNavItem = NavGroupItem | NavDirectItem;

export const PRIMARY_NAV_ITEMS: readonly PrimaryNavItem[] = [
  {
    type: "group",
    id: "buy-a-car",
    label: "Buy a car",
    matchPrefixes: ["/cars", "/buy-a-car"],
    children: [
      {
        label: "Browse all vehicles",
        href: "/cars",
        description: "Explore our full inventory available in Harare",
        icon: "car",
      },
      {
        label: "New cars",
        href: "/buy-a-car?condition=new&max_year=2027",
        description: "Factory-fresh models ready for the road",
        icon: "sparkles",
      },
      {
        label: "Used cars",
        href: "/buy-a-car?condition=used&max_year=2027",
        description: "Inspected pre-owned vehicles with verified history",
        icon: "history",
      },
      {
        label: "Recent imports",
        href: "/buy-a-car?condition=recent_import&max_year=2027",
        description: "Freshly landed imports cleared and ready to drive",
        icon: "ship",
      },
    ],
  },
  {
    type: "group",
    id: "services",
    label: "Services",
    matchPrefixes: ["/services", "/customers/trade_in"],
    children: [
      {
        label: "Car finance",
        href: "/services/car_finance",
        description: "Flexible repayment plans tailored to your budget",
        icon: "landmark",
      },
      {
        label: "Car insurance",
        href: "/services/car_insurance",
        description: "Comprehensive cover before you drive away",
        icon: "shield",
      },
      {
        label: "Car service",
        href: "/services/car_service",
        description: "Scheduled maintenance by trained technicians",
        icon: "wrench",
      },
      {
        label: "Trade in",
        href: "/customers/trade_in",
        description: "Put your current vehicle toward your next one",
        icon: "repeat",
      },
      {
        label: "Help & advice",
        href: "/services/help",
        description: "Practical buying guides and ownership support",
        icon: "help",
      },
    ],
  },
  {
    type: "link",
    id: "sell-my-car",
    label: "Sell my car",
    href: "/customers/sell_my_car",
  },
  {
    type: "link",
    id: "articles",
    label: "News & reviews",
    href: "/articles",
    matchPrefixes: ["/articles"],
  },
  {
    type: "link",
    id: "contact",
    label: "Contact",
    href: "/contact-us",
  },
];

export const MOBILE_EXTRA_LINKS: readonly NavDirectItem[] = [
  {
    type: "link",
    id: "about-us",
    label: "About us",
    href: "/about-us",
  },
];

export function isPathMatch(
  pathname: string,
  href: string,
  matchPrefixes?: readonly string[],
): boolean {
  const targetPath = href.split("?")[0] || "/";

  if (pathname === targetPath) {
    return true;
  }

  if (targetPath !== "/" && pathname.startsWith(`${targetPath}/`)) {
    return true;
  }

  if (!matchPrefixes) {
    return false;
  }

  return matchPrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

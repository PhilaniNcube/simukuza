import { createAccessControl } from "better-auth/plugins/access";
import { defaultStatements } from "better-auth/plugins/admin/access";

export const USER_ROLES = [
  "owner",
  "staff",
  "dealership",
  "seller",
  "buyer",
] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const SELF_SIGNUP_ROLES = ["buyer", "seller", "dealership"] as const;
export type SelfSignupRole = (typeof SELF_SIGNUP_ROLES)[number];

export const LISTING_STATUSES = [
  "pending_review",
  "published",
  "rejected",
] as const;

export type ListingStatus = (typeof LISTING_STATUSES)[number];

export const DEALERSHIP_STATUSES = [
  "pending",
  "verified",
  "suspended",
] as const;

export type DealershipStatus = (typeof DEALERSHIP_STATUSES)[number];

export const ROLE_LABELS: Record<UserRole, string> = {
  owner: "Site Owner",
  staff: "Simukuza Staff",
  dealership: "Dealership",
  seller: "Individual Seller",
  buyer: "Buyer",
};

export const LISTING_STATUS_LABELS: Record<ListingStatus, string> = {
  pending_review: "Pending Review",
  published: "Published",
  rejected: "Rejected",
};

export const DEALERSHIP_STATUS_LABELS: Record<DealershipStatus, string> = {
  pending: "Pending Verification",
  verified: "Verified",
  suspended: "Suspended",
};

export const statement = {
  ...defaultStatements,
  car: [
    "create",
    "update:own",
    "update:any",
    "delete:own",
    "delete:any",
    "mark-sold:own",
    "mark-sold:any",
  ],
  listing: ["moderate"],
  dealership: ["manage:own", "manage:any", "verify", "delete:any"],
  carMake: ["manage"],
  inquiry: ["create", "read:own", "read:any"],
  review: ["create", "moderate"],
  staffInvite: ["create", "list", "revoke"],
} as const;

export const ac = createAccessControl(statement);

export const owner = ac.newRole({
  user: [
    "create",
    "list",
    "set-role",
    "ban",
    "impersonate",
    "impersonate-admins",
    "delete",
    "set-password",
    "set-email",
    "set-phone",
    "get",
    "update",
  ],
  session: ["list", "revoke", "delete"],
  car: [
    "create",
    "update:own",
    "update:any",
    "delete:own",
    "delete:any",
    "mark-sold:own",
    "mark-sold:any",
  ],
  listing: ["moderate"],
  dealership: ["manage:own", "manage:any", "verify", "delete:any"],
  carMake: ["manage"],
  inquiry: ["create", "read:own", "read:any"],
  review: ["create", "moderate"],
  staffInvite: ["create", "list", "revoke"],
});

export const staff = ac.newRole({
  user: ["list", "ban", "get"],
  session: ["list", "revoke"],
  car: [
    "create",
    "update:own",
    "update:any",
    "delete:own",
    "delete:any",
    "mark-sold:own",
    "mark-sold:any",
  ],
  listing: ["moderate"],
  dealership: ["manage:any", "verify"],
  carMake: ["manage"],
  inquiry: ["read:any"],
  review: ["moderate"],
});

export const dealership = ac.newRole({
  car: ["create", "update:own", "delete:own", "mark-sold:own"],
  dealership: ["manage:own"],
  inquiry: ["create", "read:own"],
  review: ["create"],
});

export const seller = ac.newRole({
  car: ["create", "update:own", "delete:own", "mark-sold:own"],
  inquiry: ["create", "read:own"],
  review: ["create"],
});

export const buyer = ac.newRole({
  inquiry: ["create", "read:own"],
  review: ["create"],
});

export const roles = {
  owner,
  staff,
  dealership,
  seller,
  buyer,
} as const;

export function normalizeRole(role?: string | null): UserRole {
  if (role && (USER_ROLES as readonly string[]).includes(role)) {
    return role as UserRole;
  }
  return "buyer";
}

export function normalizeListingStatus(status?: string | null): ListingStatus {
  if (status && (LISTING_STATUSES as readonly string[]).includes(status)) {
    return status as ListingStatus;
  }
  return "pending_review";
}

export function normalizeDealershipStatus(
  status?: string | null
): DealershipStatus {
  if (status && (DEALERSHIP_STATUSES as readonly string[]).includes(status)) {
    return status as DealershipStatus;
  }
  return "pending";
}

type PermissionCheck = Parameters<typeof owner.authorize>[0];

export function hasPermission(
  role: UserRole,
  permissions: PermissionCheck
): boolean {
  return roles[role].authorize(permissions).success;
}

export function isOwner(role: UserRole): boolean {
  return role === "owner";
}

export function isStaffOrOwner(role: UserRole): boolean {
  return role === "owner" || role === "staff";
}

export function isSellerOrDealership(role: UserRole): boolean {
  return role === "dealership" || role === "seller";
}

export function getDefaultRouteForRole(role: UserRole): string {
  switch (role) {
    case "owner":
    case "staff":
      return "/staff";
    case "dealership":
    case "seller":
      return "/dashboard";
    case "buyer":
    default:
      return "/account";
  }
}

export function isSafeCallbackUrl(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return null;
  }
  return trimmed;
}

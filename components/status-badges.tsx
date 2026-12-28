import { Badge } from "@/components/ui/badge";
import {
  DEALERSHIP_STATUS_LABELS,
  LISTING_STATUS_LABELS,
  ROLE_LABELS,
  type DealershipStatus,
  type ListingStatus,
  type UserRole,
} from "@/lib/permissions";

export function RoleBadge({ role }: { role: UserRole }) {
  const variant =
    role === "owner"
      ? "default"
      : role === "staff"
        ? "secondary"
        : role === "dealership"
          ? "outline"
          : "outline";

  const extraClass =
    role === "owner"
      ? "bg-pink-600 text-white hover:bg-pink-700"
      : role === "staff"
        ? "bg-indigo-100 text-indigo-800 hover:bg-indigo-100"
        : role === "dealership"
          ? "border-blue-300 bg-blue-50 text-blue-800"
          : role === "seller"
            ? "border-amber-300 bg-amber-50 text-amber-800"
            : "border-slate-300 bg-slate-50 text-slate-700";

  return (
    <Badge variant={variant} className={extraClass}>
      {ROLE_LABELS[role]}
    </Badge>
  );
}

export function ListingStatusBadge({ status }: { status: ListingStatus }) {
  if (status === "published") {
    return (
      <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">
        {LISTING_STATUS_LABELS.published}
      </Badge>
    );
  }

  if (status === "rejected") {
    return (
      <Badge variant="destructive">{LISTING_STATUS_LABELS.rejected}</Badge>
    );
  }

  return (
    <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">
      {LISTING_STATUS_LABELS.pending_review}
    </Badge>
  );
}

export function DealershipStatusBadge({
  status,
}: {
  status: DealershipStatus;
}) {
  if (status === "verified") {
    return (
      <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">
        {DEALERSHIP_STATUS_LABELS.verified}
      </Badge>
    );
  }

  if (status === "suspended") {
    return (
      <Badge variant="destructive">{DEALERSHIP_STATUS_LABELS.suspended}</Badge>
    );
  }

  return (
    <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">
      {DEALERSHIP_STATUS_LABELS.pending}
    </Badge>
  );
}

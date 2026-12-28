"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { approveCar, deleteCar, rejectCar, toggleCarSold } from "@/actions/car-moderation";
import { updateDealershipStatus } from "@/actions/dealership-moderation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { DealershipStatus, ListingStatus } from "@/lib/permissions";

export function CarModerationControls({
  carId,
  status,
  sold,
  showDelete = false,
}: {
  carId: number;
  status: ListingStatus;
  sold?: boolean;
  showDelete?: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [showRejectBox, setShowRejectBox] = useState(false);
  const [reason, setReason] = useState("");

  const handleApprove = () => {
    startTransition(async () => {
      const result = await approveCar(carId);
      if (result.status === 200) {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  };

  const handleReject = () => {
    startTransition(async () => {
      const result = await rejectCar(carId, reason);
      if (result.status === 200) {
        toast.success(result.message);
        setShowRejectBox(false);
        setReason("");
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  };

  const handleToggleSold = () => {
    if (sold === undefined) return;
    startTransition(async () => {
      const result = await toggleCarSold(carId, !sold);
      if (result.status === 200) {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  };

  const handleDelete = () => {
    startTransition(async () => {
      const result = await deleteCar(carId);
      if (result.status === 200) {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-end gap-2">
        {status !== "published" ? (
          <Button size="sm" disabled={isPending} onClick={handleApprove}>
            Approve
          </Button>
        ) : null}
        {status !== "rejected" ? (
          <Button
            size="sm"
            variant="outline"
            disabled={isPending}
            onClick={() => setShowRejectBox((prev) => !prev)}
          >
            {showRejectBox ? "Cancel" : "Reject"}
          </Button>
        ) : null}
        {sold !== undefined ? (
          <Button
            size="sm"
            variant="outline"
            disabled={isPending}
            onClick={handleToggleSold}
          >
            {sold ? "Mark Available" : "Mark Sold"}
          </Button>
        ) : null}
        {showDelete ? (
          <Button
            size="sm"
            variant="destructive"
            disabled={isPending}
            onClick={handleDelete}
          >
            Delete
          </Button>
        ) : null}
      </div>

      {showRejectBox ? (
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            placeholder="Reason for rejection (min 5 chars)"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            className="min-w-[220px]"
          />
          <Button
            size="sm"
            variant="destructive"
            disabled={isPending || reason.trim().length < 5}
            onClick={handleReject}
          >
            Confirm Reject
          </Button>
        </div>
      ) : null}
    </div>
  );
}

export function DealershipStatusControls({
  dealershipId,
  currentStatus,
}: {
  dealershipId: number;
  currentStatus: DealershipStatus;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleStatusChange = (nextStatus: DealershipStatus) => {
    startTransition(async () => {
      const result = await updateDealershipStatus(dealershipId, nextStatus);
      if (result.status === 200) {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  };

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {currentStatus !== "verified" ? (
        <Button
          size="sm"
          disabled={isPending}
          onClick={() => handleStatusChange("verified")}
        >
          Verify
        </Button>
      ) : null}
      {currentStatus !== "suspended" ? (
        <Button
          size="sm"
          variant="destructive"
          disabled={isPending}
          onClick={() => handleStatusChange("suspended")}
        >
          Suspend
        </Button>
      ) : null}
      {currentStatus === "suspended" ? (
        <Button
          size="sm"
          variant="outline"
          disabled={isPending}
          onClick={() => handleStatusChange("pending")}
        >
          Move to Pending
        </Button>
      ) : null}
    </div>
  );
}

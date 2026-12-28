"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  deleteCar,
  resubmitCar,
  toggleCarSold,
} from "@/actions/car-moderation";
import { Button } from "@/components/ui/button";
import type { ListingStatus } from "@/lib/permissions";

export function CarRowActions({
  carId,
  sold,
  listingStatus,
}: {
  carId: number;
  sold: boolean;
  listingStatus: ListingStatus;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleToggleSold = () => {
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

  const handleResubmit = () => {
    startTransition(async () => {
      const result = await resubmitCar(carId);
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
    <div className="flex flex-wrap items-center justify-end gap-2">
      {listingStatus === "rejected" ? (
        <Button
          size="sm"
          variant="outline"
          disabled={isPending}
          onClick={handleResubmit}
        >
          Resubmit
        </Button>
      ) : null}
      <Button
        size="sm"
        variant="outline"
        disabled={isPending}
        onClick={handleToggleSold}
      >
        {sold ? "Mark Available" : "Mark Sold"}
      </Button>
      <Button
        size="sm"
        variant="destructive"
        disabled={isPending}
        onClick={handleDelete}
      >
        Delete
      </Button>
    </div>
  );
}

export function ResubmitListingButton({ carId }: { carId: number }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      size="sm"
      disabled={isPending}
      onClick={() => {
        startTransition(async () => {
          const result = await resubmitCar(carId);
          if (result.status === 200) {
            toast.success(result.message);
            router.refresh();
          } else {
            toast.error(result.message);
          }
        });
      }}
    >
      {isPending ? "Submitting..." : "Resubmit for Review"}
    </Button>
  );
}

export function DeleteCarButton({ carId }: { carId: number }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      size="sm"
      variant="destructive"
      disabled={isPending}
      onClick={() => {
        startTransition(async () => {
          const result = await deleteCar(carId);
          if (result.status === 200) {
            toast.success(result.message);
            router.refresh();
          } else {
            toast.error(result.message);
          }
        });
      }}
    >
      Delete
    </Button>
  );
}

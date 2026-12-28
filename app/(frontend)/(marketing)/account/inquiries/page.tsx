import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getMyInquiries } from "@/lib/fetchers/account";
import { formatToUsd } from "@/lib/utils";

async function BuyerInquiriesList() {
  await connection();
  const inquiries = await getMyInquiries();

  if (inquiries.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No inquiries yet</CardTitle>
          <CardDescription>
            When you message a seller about a vehicle, it will appear here.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link href="/cars">Browse Cars</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {inquiries.map((inquiry) => (
        <Card key={inquiry.id}>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-base">
                {inquiry.carYear} {inquiry.carMake} {inquiry.carModel}
              </CardTitle>
              <span className="text-xs text-gray-500">
                {new Date(inquiry.created_at).toLocaleDateString()}
              </span>
            </div>
            {inquiry.carPrice != null ? (
              <CardDescription>{formatToUsd(inquiry.carPrice)}</CardDescription>
            ) : null}
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-gray-700">{inquiry.message}</p>
            <Button asChild variant="outline" size="sm">
              <Link href={`/cars/${inquiry.car_id}`}>View Listing</Link>
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function AccountInquiriesPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      }
    >
      <BuyerInquiriesList />
    </Suspense>
  );
}

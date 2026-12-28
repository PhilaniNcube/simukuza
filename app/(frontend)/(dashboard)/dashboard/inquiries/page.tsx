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
import { getSellerReceivedInquiries } from "@/lib/fetchers/account";

async function ReceivedInquiriesList() {
  await connection();
  const inquiries = await getSellerReceivedInquiries();

  if (inquiries.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No inquiries yet</CardTitle>
          <CardDescription>
            Messages from interested buyers on your listings will appear here.
          </CardDescription>
        </CardHeader>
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
              <span className="text-xs text-muted-foreground">
                {new Date(inquiry.created_at).toLocaleDateString()}
              </span>
            </div>
            <CardDescription>
              From {inquiry.buyerName || "Buyer"}{" "}
              {inquiry.buyerEmail ? `(${inquiry.buyerEmail})` : ""}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-gray-700">{inquiry.message}</p>
            <Button asChild variant="outline" size="sm">
              <Link href={`/dashboard/cars/${inquiry.car_id}`}>
                Open Listing
              </Link>
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function SellerInquiriesPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold text-gray-800">
        Inquiries Received
      </h1>
      <Suspense
        fallback={
          <div className="space-y-4">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        }
      >
        <ReceivedInquiriesList />
      </Suspense>
    </div>
  );
}

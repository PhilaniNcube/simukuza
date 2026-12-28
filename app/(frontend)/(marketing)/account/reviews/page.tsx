import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getMyReviews } from "@/lib/fetchers/account";

async function BuyerReviewsList() {
  await connection();
  const reviews = await getMyReviews();

  if (reviews.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No reviews yet</CardTitle>
          <CardDescription>
            Reviews you submit on vehicles will show up here.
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
      {reviews.map((review) => (
        <Card key={review.id}>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-base">
                {review.carYear} {review.carMake} {review.carModel}
              </CardTitle>
              <span className="text-xs text-gray-500">
                {new Date(review.created_at).toLocaleDateString()}
              </span>
            </div>
            {review.rating != null ? (
              <CardDescription className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span>{review.rating} / 5</span>
              </CardDescription>
            ) : null}
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-gray-700">
              {review.comment || "No comment provided."}
            </p>
            <Button asChild variant="outline" size="sm">
              <Link href={`/cars/${review.car_id}`}>View Listing</Link>
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function AccountReviewsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      }
    >
      <BuyerReviewsList />
    </Suspense>
  );
}

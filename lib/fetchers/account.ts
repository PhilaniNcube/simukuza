import "server-only";

import { desc, eq } from "drizzle-orm";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { getSession } from "@/lib/auth-server";
import { db } from "@/lib/db";
import { cars, inquiries, reviews, user } from "@/lib/db/schema";

export async function getMyInquiries() {
  await connection();

  try {
    const session = await getSession();
    if (!session) return [];

    return await db
      .select({
        id: inquiries.id,
        message: inquiries.message,
        created_at: inquiries.created_at,
        car_id: inquiries.car_id,
        carMake: cars.make,
        carModel: cars.model,
        carYear: cars.year,
        carPrice: cars.price,
      })
      .from(inquiries)
      .leftJoin(cars, eq(inquiries.car_id, cars.id))
      .where(eq(inquiries.user_id, session.user.id))
      .orderBy(desc(inquiries.created_at));
  } catch (error) {
    unstable_rethrow(error);
    console.error("Failed to fetch buyer inquiries:", error);
    return [];
  }
}

export async function getMyReviews() {
  await connection();

  try {
    const session = await getSession();
    if (!session) return [];

    return await db
      .select({
        id: reviews.id,
        rating: reviews.rating,
        comment: reviews.comment,
        created_at: reviews.created_at,
        car_id: reviews.car_id,
        carMake: cars.make,
        carModel: cars.model,
        carYear: cars.year,
      })
      .from(reviews)
      .leftJoin(cars, eq(reviews.car_id, cars.id))
      .where(eq(reviews.user_id, session.user.id))
      .orderBy(desc(reviews.created_at));
  } catch (error) {
    unstable_rethrow(error);
    console.error("Failed to fetch buyer reviews:", error);
    return [];
  }
}

export async function getSellerReceivedInquiries() {
  await connection();

  try {
    const session = await getSession();
    if (!session) return [];

    return await db
      .select({
        id: inquiries.id,
        message: inquiries.message,
        created_at: inquiries.created_at,
        car_id: inquiries.car_id,
        carMake: cars.make,
        carModel: cars.model,
        carYear: cars.year,
        buyerName: user.name,
        buyerEmail: user.email,
      })
      .from(inquiries)
      .innerJoin(cars, eq(inquiries.car_id, cars.id))
      .leftJoin(user, eq(inquiries.user_id, user.id))
      .where(eq(cars.user_id, session.user.id))
      .orderBy(desc(inquiries.created_at));
  } catch (error) {
    unstable_rethrow(error);
    console.error("Failed to fetch seller inquiries:", error);
    return [];
  }
}

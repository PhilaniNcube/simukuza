import { and, desc, eq, gte, inArray, like, lte, or } from "drizzle-orm";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { carFeatures, carImages, cars } from "@/lib/db/schema";
import { getSession, getSessionRole } from "@/lib/auth-server";
import { isStaffOrOwner } from "@/lib/permissions";
import { getPublicImageUrl } from "@/lib/storage";

export async function getCars() {
  await connection();

  try {
    return await db
      .select()
      .from(cars)
      .where(and(eq(cars.sold, false), eq(cars.listing_status, "published")));
  } catch (error) {
    unstable_rethrow(error);
    console.error("Failed to fetch cars:", error);
    return [];
  }
}

export async function getCarsWithImages(limit?: number) {
  await connection();

  try {
    const availableCars = await db
      .select()
      .from(cars)
      .where(and(eq(cars.sold, false), eq(cars.listing_status, "published")))
      .orderBy(desc(cars.created_at))
      .limit(limit ?? 1000);

    if (availableCars.length === 0) {
      return { cars: [], carImages: [] };
    }

    const images = await db
      .select()
      .from(carImages)
      .where(
        inArray(
          carImages.car_id,
          availableCars.map((car) => car.id)
        )
      );

    return { cars: availableCars, carImages: images };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Failed to fetch cars with images:", error);
    return { cars: [], carImages: [] };
  }
}

export async function getMyCars() {
  await connection();

  try {
    const session = await getSession();

    if (!session) {
      return [];
    }

    const myCars = await db
      .select()
      .from(cars)
      .where(eq(cars.user_id, session.user.id))
      .orderBy(desc(cars.created_at));

    if (myCars.length === 0) {
      return [];
    }

    const ids = myCars.map((car) => car.id);

    const [images, features] = await Promise.all([
      db.select().from(carImages).where(inArray(carImages.car_id, ids)),
      db.select().from(carFeatures).where(inArray(carFeatures.car_id, ids)),
    ]);

    return myCars.map((car) => ({
      ...car,
      car_images: images.filter((image) => image.car_id === car.id),
      car_features: features.filter((feature) => feature.car_id === car.id),
    }));
  } catch (error) {
    unstable_rethrow(error);
    console.error("Failed to fetch user cars:", error);
    return [];
  }
}

export async function getMyCar(id: number) {
  if (!Number.isFinite(id)) {
    return null;
  }

  await connection();

  try {
    const session = await getSession();

    if (!session) {
      return null;
    }

    const role = getSessionRole(session);
    const whereClause = isStaffOrOwner(role)
      ? eq(cars.id, id)
      : and(eq(cars.id, id), eq(cars.user_id, session.user.id));

    const [car] = await db.select().from(cars).where(whereClause).limit(1);
    return car ?? null;
  } catch (error) {
    unstable_rethrow(error);
    console.error("Failed to fetch owned car:", error);
    return null;
  }
}

export async function getCar(id: number) {
  if (!Number.isFinite(id)) {
    return null;
  }

  await connection();

  try {
    const [car] = await db.select().from(cars).where(eq(cars.id, id)).limit(1);
    return car ?? null;
  } catch (error) {
    unstable_rethrow(error);
    console.error("Failed to fetch car:", error);
    return null;
  }
}

export async function getCarWithImages(id: number) {
  if (!Number.isFinite(id)) {
    return null;
  }

  await connection();

  try {
    const [car] = await db.select().from(cars).where(eq(cars.id, id)).limit(1);

    if (!car) {
      return null;
    }

    // Only allow viewing unapproved cars to their owner or Simukuza staff/owner.
    if (car.listing_status !== "published") {
      const session = await getSession();
      const role = getSessionRole(session);
      const canPreview =
        Boolean(session) &&
        (car.user_id === session?.user.id || isStaffOrOwner(role));

      if (!canPreview) {
        return null;
      }
    }

    const [images, features] = await Promise.all([
      db
        .select({ image_url: carImages.image_url })
        .from(carImages)
        .where(eq(carImages.car_id, id)),
      db
        .select({ feature: carFeatures.feature })
        .from(carFeatures)
        .where(eq(carFeatures.car_id, id)),
    ]);

    return {
      ...car,
      images: images.map((image) => image.image_url),
      features: features.map((feature) => feature.feature),
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Failed to fetch car details:", error);
    return null;
  }
}

async function getCarsByCondition(condition: string) {
  await connection();

  try {
    const rows = await db
      .select()
      .from(cars)
      .where(
        and(
          eq(cars.condition, condition),
          eq(cars.sold, false),
          eq(cars.listing_status, "published")
        )
      );

    if (rows.length === 0) {
      return { cars: [], count: 0 };
    }

    const images = await db
      .select({ car_id: carImages.car_id, image_url: carImages.image_url })
      .from(carImages)
      .where(
        inArray(
          carImages.car_id,
          rows.map((car) => car.id)
        )
      );

    return {
      cars: rows.map((car) => ({
        ...car,
        image_url: images
          .filter((image) => image.car_id === car.id)
          .map((image) => image.image_url),
      })),
      count: rows.length,
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Failed to fetch cars by condition:", error);
    return { cars: [], count: 0 };
  }
}

export async function getNewCars() {
  return getCarsByCondition("new");
}

export async function getUsedCars() {
  return getCarsByCondition("used");
}

export async function getRecentImports() {
  return getCarsByCondition("recent_import");
}

export async function getCarImages(carId: number) {
  if (!Number.isFinite(carId)) {
    return [];
  }

  await connection();

  try {
    const images = await db
      .select({ image_url: carImages.image_url })
      .from(carImages)
      .where(eq(carImages.car_id, carId));

    return images.map((image) => image.image_url);
  } catch (error) {
    unstable_rethrow(error);
    console.error("Failed to fetch car images:", error);
    return [];
  }
}

export const getPublicUrl = async (path: string) => {
  return getPublicImageUrl(path);
};

export async function searchCars(
  min_price: string,
  max_price: string,
  min_mileage: string,
  max_mileage: string,
  min_year: string,
  max_year: string,
  make: string,
  model: string,
  condition: string | undefined
) {
  await connection();

  const year = new Date().getFullYear();

  const minPrice = Number(min_price) || 0;
  const maxPrice = Number(max_price) || 1000000;
  const minMileage = Number(min_mileage) || 0;
  const maxMileage = Number(max_mileage) || 1000000;
  const minYear = Number(min_year) || 0;
  const maxYear = Number(max_year) || year + 1;
  const conditionQuery = condition || "new";

  try {
    const rows = await db
      .select()
      .from(cars)
      .where(
        and(
          eq(cars.listing_status, "published"),
          eq(cars.sold, false),
          like(cars.make, `%${make}%`),
          like(cars.model, `%${model}%`),
          gte(cars.price, minPrice),
          lte(cars.price, maxPrice),
          gte(cars.mileage, minMileage),
          lte(cars.mileage, maxMileage),
          gte(cars.year, minYear),
          lte(cars.year, maxYear),
          or(
            like(cars.condition, `%${conditionQuery}%`),
            eq(cars.condition, conditionQuery)
          )
        )
      );

    if (rows.length === 0) {
      return [];
    }

    const ids = rows.map((car) => car.id);

    const [images, features] = await Promise.all([
      db
        .select({ car_id: carImages.car_id, image_url: carImages.image_url })
        .from(carImages)
        .where(inArray(carImages.car_id, ids)),
      db
        .select({ car_id: carFeatures.car_id, feature: carFeatures.feature })
        .from(carFeatures)
        .where(inArray(carFeatures.car_id, ids)),
    ]);

    return rows.map((car) => ({
      ...car,
      car_images: images.filter((image) => image.car_id === car.id),
      car_features: features.filter((feature) => feature.car_id === car.id),
    }));
  } catch (error) {
    unstable_rethrow(error);
    console.error("Failed to search cars:", error);
    return [];
  }
}

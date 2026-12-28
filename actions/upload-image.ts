"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getSession, getSessionRole } from "@/lib/auth-server";
import { db } from "@/lib/db";
import { carImages, cars } from "@/lib/db/schema";
import { hasPermission } from "@/lib/permissions";
import { deleteObject, uploadObject } from "@/lib/r2";
import { newCarImageSchema } from "@/utils/types";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

export async function uploadImage(prevState: unknown, formData: FormData) {
  const session = await getSession();

  if (!session) {
    return {
      status: 401,
      error: "Unauthorized",
      message: "You must be logged in to upload images",
    };
  }

  const role = getSessionRole(session);
  const canUpdateAny = hasPermission(role, { car: ["update:any"] });
  const canUpdateOwn = hasPermission(role, { car: ["update:own"] });

  if (!canUpdateAny && !canUpdateOwn) {
    return {
      status: 403,
      error: "Forbidden",
      message: "You do not have permission to upload images for this car",
    };
  }

  const file = formData.get("file");

  if (!(file instanceof File) || file.size === 0) {
    return {
      status: 400,
      error: "Invalid file",
      message: "Please select an image to upload",
    };
  }

  if (!file.type.startsWith("image/")) {
    return {
      status: 400,
      error: "Invalid file",
      message: "Only image files are allowed",
    };
  }

  if (file.size > MAX_FILE_SIZE) {
    return {
      status: 400,
      error: "Invalid file",
      message: "Image must be smaller than 10 MB",
    };
  }

  const carId = Number(formData.get("car_id"));

  if (!Number.isInteger(carId)) {
    return {
      status: 400,
      error: "Invalid car",
      message: "Invalid car id",
    };
  }

  const [car] = await db
    .select({ id: cars.id, image_url: cars.image_url })
    .from(cars)
    .where(
      canUpdateAny
        ? eq(cars.id, carId)
        : and(eq(cars.id, carId), eq(cars.user_id, session.user.id))
    )
    .limit(1);

  if (!car) {
    return {
      status: 404,
      error: "Not found",
      message: "Car not found",
    };
  }

  const extensionFromName = file.name.includes(".")
    ? file.name.split(".").pop()?.toLowerCase()
    : undefined;
  const extension =
    extensionFromName && /^[a-z0-9]+$/.test(extensionFromName)
      ? `.${extensionFromName}`
      : "";
  const key = `car_images/${carId}/${crypto.randomUUID()}${extension}`;

  const validatedFields = newCarImageSchema.safeParse({
    car_id: formData.get("car_id"),
    image_url: key,
  });

  if (!validatedFields.success) {
    return {
      status: 400,
      errors: validatedFields.error.flatten().fieldErrors,
      message: "Invalid fields",
    };
  }

  try {
    await uploadObject({
      key,
      body: new Uint8Array(await file.arrayBuffer()),
      contentType: file.type,
    });
  } catch (error) {
    console.error("R2 upload error:", error);

    return {
      status: 500,
      error: "Storage error",
      message:
        error instanceof Error ? error.message : "Failed to upload image",
    };
  }

  try {
    const [imageData] = await db
      .insert(carImages)
      .values({
        car_id: validatedFields.data.car_id,
        image_url: validatedFields.data.image_url,
      })
      .returning();

    if (!car.image_url) {
      await db
        .update(cars)
        .set({
          image_url: imageData.image_url,
          updated_at: new Date().toISOString(),
        })
        .where(eq(cars.id, car.id));
    }

    revalidatePath(`/dashboard/cars/${validatedFields.data.car_id}`);
    revalidatePath(`/staff/cars/${validatedFields.data.car_id}`);
    revalidatePath(`/cars/${validatedFields.data.car_id}`);
    revalidatePath("/cars");
    revalidatePath("/");

    return {
      status: 200,
      image_url: imageData.image_url,
      message: "Image uploaded successfully",
    };
  } catch (error) {
    console.error("Insert car image error:", error);

    // Clean up the orphaned object if the database write failed.
    await deleteObject(key).catch((cleanupError) => {
      console.error("Failed to clean up uploaded object:", cleanupError);
    });

    return {
      status: 500,
      error: "Database error",
      message:
        error instanceof Error ? error.message : "Failed to save image",
    };
  }
}

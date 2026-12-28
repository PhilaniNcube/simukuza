import "server-only";

import { count, desc, eq, inArray, sql } from "drizzle-orm";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { db } from "@/lib/db";
import {
  carImages,
  cars,
  dealerships,
  staffInvitations,
  user,
} from "@/lib/db/schema";
import {
  normalizeDealershipStatus,
  normalizeListingStatus,
  normalizeRole,
} from "@/lib/permissions";

export async function getStaffDashboardStats() {
  await connection();

  try {
    const [
      pendingCarsRows,
      publishedCarsRows,
      totalCarsRows,
      pendingDealershipsRows,
      totalUsersRows,
      staffUsersRows,
      pendingInvitesRows,
    ] = await Promise.all([
      db
        .select({ value: count() })
        .from(cars)
        .where(eq(cars.listing_status, "pending_review")),
      db
        .select({ value: count() })
        .from(cars)
        .where(eq(cars.listing_status, "published")),
      db.select({ value: count() }).from(cars),
      db
        .select({ value: count() })
        .from(dealerships)
        .where(eq(dealerships.status, "pending")),
      db.select({ value: count() }).from(user),
      db
        .select({ value: count() })
        .from(user)
        .where(inArray(user.role, ["owner", "staff"])),
      db
        .select({ value: count() })
        .from(staffInvitations)
        .where(eq(staffInvitations.status, "pending")),
    ]);

    return {
      pendingCars: pendingCarsRows[0]?.value ?? 0,
      publishedCars: publishedCarsRows[0]?.value ?? 0,
      totalCars: totalCarsRows[0]?.value ?? 0,
      pendingDealerships: pendingDealershipsRows[0]?.value ?? 0,
      totalUsers: totalUsersRows[0]?.value ?? 0,
      staffUsers: staffUsersRows[0]?.value ?? 0,
      pendingInvites: pendingInvitesRows[0]?.value ?? 0,
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Failed to fetch staff stats:", error);
    return {
      pendingCars: 0,
      publishedCars: 0,
      totalCars: 0,
      pendingDealerships: 0,
      totalUsers: 0,
      staffUsers: 0,
      pendingInvites: 0,
    };
  }
}

export async function getPendingCarsForApproval() {
  await connection();

  try {
    const rows = await db
      .select({
        id: cars.id,
        make: cars.make,
        model: cars.model,
        year: cars.year,
        price: cars.price,
        mileage: cars.mileage,
        condition: cars.condition,
        listing_status: cars.listing_status,
        created_at: cars.created_at,
        user_id: cars.user_id,
        ownerName: user.name,
        ownerEmail: user.email,
        ownerRole: user.role,
        dealershipName: dealerships.name,
      })
      .from(cars)
      .leftJoin(user, eq(cars.user_id, user.id))
      .leftJoin(dealerships, eq(cars.dealership_id, dealerships.id))
      .where(eq(cars.listing_status, "pending_review"))
      .orderBy(desc(cars.created_at));

    if (rows.length === 0) {
      return [];
    }

    const images = await db
      .select({ car_id: carImages.car_id, image_url: carImages.image_url })
      .from(carImages)
      .where(
        inArray(
          carImages.car_id,
          rows.map((r) => r.id)
        )
      );

    return rows.map((row) => ({
      ...row,
      ownerRole: normalizeRole(row.ownerRole),
      listing_status: normalizeListingStatus(row.listing_status),
      primaryImage:
        images.find((img) => img.car_id === row.id)?.image_url ?? null,
    }));
  } catch (error) {
    unstable_rethrow(error);
    console.error("Failed to fetch pending cars:", error);
    return [];
  }
}

export async function getAllCarsForStaff(statusFilter?: string) {
  await connection();

  try {
    const baseQuery = db
      .select({
        id: cars.id,
        make: cars.make,
        model: cars.model,
        year: cars.year,
        price: cars.price,
        sold: cars.sold,
        condition: cars.condition,
        listing_status: cars.listing_status,
        rejection_reason: cars.rejection_reason,
        created_at: cars.created_at,
        ownerName: user.name,
        ownerEmail: user.email,
        ownerRole: user.role,
        dealershipName: dealerships.name,
      })
      .from(cars)
      .leftJoin(user, eq(cars.user_id, user.id))
      .leftJoin(dealerships, eq(cars.dealership_id, dealerships.id));

    const validFilter =
      statusFilter === "pending_review" ||
      statusFilter === "published" ||
      statusFilter === "rejected"
        ? statusFilter
        : undefined;

    const rows = validFilter
      ? await baseQuery
          .where(eq(cars.listing_status, validFilter))
          .orderBy(desc(cars.created_at))
      : await baseQuery.orderBy(desc(cars.created_at));

    return rows.map((row) => ({
      ...row,
      ownerRole: normalizeRole(row.ownerRole),
      listing_status: normalizeListingStatus(row.listing_status),
    }));
  } catch (error) {
    unstable_rethrow(error);
    console.error("Failed to fetch staff cars list:", error);
    return [];
  }
}

export async function getAllDealershipsForStaff(statusFilter?: string) {
  await connection();

  try {
    const baseQuery = db
      .select({
        id: dealerships.id,
        name: dealerships.name,
        email: dealerships.email,
        contact_number: dealerships.contact_number,
        location: dealerships.location,
        status: dealerships.status,
        created_at: dealerships.created_at,
        verified_at: dealerships.verified_at,
        profile_id: dealerships.profile_id,
        ownerName: user.name,
        ownerEmail: user.email,
      })
      .from(dealerships)
      .leftJoin(user, eq(dealerships.profile_id, user.id));

    const validFilter =
      statusFilter === "pending" ||
      statusFilter === "verified" ||
      statusFilter === "suspended"
        ? statusFilter
        : undefined;

    const rows = validFilter
      ? await baseQuery
          .where(eq(dealerships.status, validFilter))
          .orderBy(desc(dealerships.created_at))
      : await baseQuery.orderBy(desc(dealerships.created_at));

    const carCounts = await db
      .select({
        dealership_id: cars.dealership_id,
        value: sql<number>`count(*)`,
      })
      .from(cars)
      .groupBy(cars.dealership_id);

    const countMap = new Map<number, number>();
    for (const item of carCounts) {
      if (item.dealership_id != null) {
        countMap.set(item.dealership_id, Number(item.value));
      }
    }

    return rows.map((row) => ({
      ...row,
      status: normalizeDealershipStatus(row.status),
      carCount: countMap.get(row.id) ?? 0,
    }));
  } catch (error) {
    unstable_rethrow(error);
    console.error("Failed to fetch staff dealerships:", error);
    return [];
  }
}

export async function getAllUsersForStaff() {
  await connection();

  try {
    const rows = await db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        emailVerified: user.emailVerified,
        role: user.role,
        banned: user.banned,
        banReason: user.banReason,
        createdAt: user.createdAt,
      })
      .from(user)
      .orderBy(desc(user.createdAt));

    return rows.map((row) => ({
      ...row,
      role: normalizeRole(row.role),
    }));
  } catch (error) {
    unstable_rethrow(error);
    console.error("Failed to fetch users:", error);
    return [];
  }
}

export async function getStaffTeamAndInvites() {
  await connection();

  try {
    const [teamRows, inviteRows] = await Promise.all([
      db
        .select({
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          banned: user.banned,
          banReason: user.banReason,
          createdAt: user.createdAt,
        })
        .from(user)
        .where(inArray(user.role, ["owner", "staff"]))
        .orderBy(desc(user.createdAt)),
      db
        .select({
          id: staffInvitations.id,
          email: staffInvitations.email,
          role: staffInvitations.role,
          status: staffInvitations.status,
          expires_at: staffInvitations.expires_at,
          accepted_at: staffInvitations.accepted_at,
          created_at: staffInvitations.created_at,
          invitedByName: user.name,
          invitedByEmail: user.email,
        })
        .from(staffInvitations)
        .leftJoin(user, eq(staffInvitations.invited_by, user.id))
        .orderBy(desc(staffInvitations.created_at)),
    ]);

    const now = Date.now();

    return {
      team: teamRows.map((row) => ({
        ...row,
        role: normalizeRole(row.role),
      })),
      invitations: inviteRows.map((row) => ({
        ...row,
        isExpired: row.status === "pending" && row.expires_at.getTime() < now,
      })),
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Failed to fetch staff team:", error);
    return { team: [], invitations: [] };
  }
}

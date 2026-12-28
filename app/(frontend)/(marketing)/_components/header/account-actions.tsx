import Link from "next/link";
import { connection } from "next/server";
import { LayoutDashboard, ShieldCheck, UserCircle } from "lucide-react";
import { getCurrentUser } from "@/lib/auth-server";
import {
  isSellerOrDealership,
  isStaffOrOwner,
  normalizeRole,
} from "@/lib/permissions";
import { MobileSignOutForm, UserMenu } from "./user-menu";
import styles from "./header.module.css";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export async function DesktopAccountActions() {
  await connection();
  const user = await getCurrentUser();

  if (user) {
    const role = normalizeRole((user as { role?: string | null }).role);
    return (
      <UserMenu
        user={{
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          role,
        }}
      />
    );
  }

  return (
    <Link href="/login" className={styles.signInButton}>
      <UserCircle size={17} strokeWidth={1.9} aria-hidden="true" />
      <span>Sign in</span>
    </Link>
  );
}

export function DesktopAccountActionsSkeleton() {
  return <div className={styles.desktopAuthSkeleton} aria-hidden="true" />;
}

export async function MobileAccountActions() {
  await connection();
  const user = await getCurrentUser();

  if (user) {
    const role = normalizeRole((user as { role?: string | null }).role);
    const portalHref = isStaffOrOwner(role)
      ? "/staff"
      : isSellerOrDealership(role)
        ? "/dashboard"
        : "/account";
    const portalLabel = isStaffOrOwner(role)
      ? "Staff Portal"
      : isSellerOrDealership(role)
        ? "Seller Dashboard"
        : "My Account";

    return (
      <div className={styles.mobileAuthStack}>
        <div className={styles.mobileUserCard}>
          <span className={styles.userAvatar} aria-hidden="true">
            {getInitials(user.name)}
          </span>
          <div className={styles.mobileUserMeta}>
            <p className={styles.userDropdownName}>{user.name}</p>
            <p className={styles.userDropdownEmail}>{user.email}</p>
          </div>
        </div>
        <Link href={portalHref} className={styles.mobilePrimaryAction}>
          {isStaffOrOwner(role) ? (
            <ShieldCheck size={17} aria-hidden="true" />
          ) : (
            <LayoutDashboard size={17} aria-hidden="true" />
          )}
          <span>{portalLabel}</span>
        </Link>
        {portalHref !== "/account" ? (
          <Link href="/account" className={styles.mobileSecondaryAction}>
            My Account
          </Link>
        ) : null}
        <MobileSignOutForm />
      </div>
    );
  }

  return (
    <div className={styles.mobileAuthStack}>
      <Link href="/login" className={styles.mobilePrimaryAction}>
        <UserCircle size={17} aria-hidden="true" />
        <span>Sign in</span>
      </Link>
      <Link href="/sign-up" className={styles.mobileSecondaryAction}>
        Create account
      </Link>
    </div>
  );
}

export function MobileAccountActionsSkeleton() {
  return (
    <div className={styles.mobileAuthSkeleton} aria-hidden="true">
      <div className={styles.mobileAuthSkeletonBar} />
      <div className={styles.mobileAuthSkeletonBar} />
    </div>
  );
}

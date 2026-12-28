"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import {
  ChevronDown,
  LayoutDashboard,
  Loader2,
  LogOut,
  ShieldCheck,
  UserCircle,
} from "lucide-react";
import { logout } from "@/actions/logout";
import { isSellerOrDealership, isStaffOrOwner } from "@/lib/permissions";
import type { SessionUser } from "@/utils/types";
import styles from "./header.module.css";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getFirstName(name: string): string {
  return name.trim().split(/\s+/)[0] || "Account";
}

function DesktopSignOutButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      className={styles.userMenuItem}
      role="menuitem"
      disabled={pending}
    >
      {pending ? (
        <Loader2 size={16} className="animate-spin" aria-hidden="true" />
      ) : (
        <LogOut size={16} aria-hidden="true" />
      )}
      <span>{pending ? "Signing out..." : "Sign out"}</span>
    </button>
  );
}

function MobileSignOutButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      className={styles.mobileSecondaryAction}
      disabled={pending}
    >
      {pending ? (
        <Loader2 size={16} className="animate-spin" aria-hidden="true" />
      ) : (
        <LogOut size={16} aria-hidden="true" />
      )}
      <span>{pending ? "Signing out..." : "Sign out"}</span>
    </button>
  );
}

export function UserMenu({ user }: { user: SessionUser }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const initials = getInitials(user.name);
  const firstName = getFirstName(user.name);

  return (
    <div
      ref={rootRef}
      className={styles.userMenuRoot}
      onBlur={(event) => {
        if (
          event.relatedTarget &&
          rootRef.current &&
          !rootRef.current.contains(event.relatedTarget as Node)
        ) {
          setOpen(false);
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        className={styles.userMenuTrigger}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={menuId}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className={styles.userAvatar} aria-hidden="true">
          {initials}
        </span>
        <span className={styles.userFirstName}>{firstName}</span>
        <ChevronDown className={styles.chevron} aria-hidden="true" />
      </button>

      {open ? (
        <div id={menuId} role="menu" className={styles.userDropdown}>
          <div className={styles.userDropdownHeader}>
            <p className={styles.userDropdownName}>{user.name}</p>
            <p className={styles.userDropdownEmail}>{user.email}</p>
          </div>
          {isStaffOrOwner(user.role) ? (
            <Link
              href="/staff"
              role="menuitem"
              className={styles.userMenuItem}
              onNavigate={() => setOpen(false)}
            >
              <ShieldCheck size={16} aria-hidden="true" />
              <span>Staff Portal</span>
            </Link>
          ) : null}
          {isSellerOrDealership(user.role) ? (
            <Link
              href="/dashboard"
              role="menuitem"
              className={styles.userMenuItem}
              onNavigate={() => setOpen(false)}
            >
              <LayoutDashboard size={16} aria-hidden="true" />
              <span>Seller Dashboard</span>
            </Link>
          ) : null}
          <Link
            href="/account"
            role="menuitem"
            className={styles.userMenuItem}
            onNavigate={() => setOpen(false)}
          >
            <UserCircle size={16} aria-hidden="true" />
            <span>My Account</span>
          </Link>
          <form action={logout}>
            <DesktopSignOutButton />
          </form>
        </div>
      ) : null}
    </div>
  );
}

export function MobileSignOutForm() {
  return (
    <form action={logout}>
      <MobileSignOutButton />
    </form>
  );
}

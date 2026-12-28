"use client";

import { useCallback, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  Car,
  ChevronDown,
  HelpCircle,
  History,
  Landmark,
  Menu,
  Repeat,
  Shield,
  Ship,
  Sparkles,
  Wrench,
  X,
} from "lucide-react";
import {
  MOBILE_EXTRA_LINKS,
  PRIMARY_NAV_ITEMS,
  type NavIconName,
} from "./nav-config";
import styles from "./header.module.css";

const ICON_MAP: Record<NavIconName, typeof Car> = {
  car: Car,
  sparkles: Sparkles,
  history: History,
  ship: Ship,
  landmark: Landmark,
  shield: Shield,
  wrench: Wrench,
  repeat: Repeat,
  help: HelpCircle,
};

function MobileSubIcon({ name }: { name: NavIconName }) {
  const Icon = ICON_MAP[name];
  return (
    <Icon
      className={styles.mobileSubIcon}
      strokeWidth={1.75}
      aria-hidden="true"
    />
  );
}

export function MobileNav({
  accountSlot,
  logo,
}: {
  accountSlot: ReactNode;
  logo: ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  const openDrawer = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    setIsOpen(true);
  }, []);

  const closeDrawer = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open) return;
    dialog.close();
  }, []);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    triggerRef.current?.focus();
  }, []);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={styles.mobileTrigger}
        aria-label="Open navigation menu"
        aria-expanded={isOpen}
        aria-controls="mobile-nav-drawer"
        onClick={openDrawer}
      >
        <Menu size={22} strokeWidth={1.85} aria-hidden="true" />
      </button>

      <dialog
        ref={dialogRef}
        id="mobile-nav-drawer"
        aria-label="Site navigation"
        className={styles.drawer}
        onClose={handleClose}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            closeDrawer();
          }
        }}
      >
        <div className={styles.drawerHeader}>
          <div onClick={closeDrawer}>{logo}</div>
          <button
            type="button"
            className={styles.drawerClose}
            aria-label="Close navigation menu"
            onClick={closeDrawer}
          >
            <X size={20} strokeWidth={1.85} aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Mobile" className={styles.drawerBody}>
          <ul className={styles.mobileNavList}>
            {PRIMARY_NAV_ITEMS.map((item) => {
              if (item.type === "group") {
                return (
                  <li key={item.id}>
                    <details
                      className={styles.mobileDetails}
                      name="mobile-nav-group"
                    >
                      <summary className={styles.mobileSummary}>
                        <span>{item.label}</span>
                        <ChevronDown
                          className={styles.chevron}
                          aria-hidden="true"
                        />
                      </summary>
                      <ul className={styles.mobileSubList}>
                        {item.children.map((child) => (
                          <li key={child.href}>
                            <Link
                              href={child.href}
                              className={styles.mobileSubLink}
                              onNavigate={closeDrawer}
                            >
                              <MobileSubIcon name={child.icon} />
                              <span>{child.label}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </details>
                  </li>
                );
              }

              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    className={styles.mobileDirectLink}
                    onNavigate={closeDrawer}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className={styles.drawerDivider} role="separator" />

          <ul className={styles.mobileNavList}>
            {MOBILE_EXTRA_LINKS.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className={styles.mobileDirectLink}
                  onNavigate={closeDrawer}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div
          className={styles.drawerFooter}
          onClick={(event) => {
            if ((event.target as HTMLElement).closest("a")) {
              closeDrawer();
            }
          }}
        >
          {accountSlot}
        </div>
      </dialog>
    </>
  );
}

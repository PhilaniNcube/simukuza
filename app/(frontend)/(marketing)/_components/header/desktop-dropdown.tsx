"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  Car,
  ChevronDown,
  HelpCircle,
  History,
  Landmark,
  Repeat,
  Shield,
  Ship,
  Sparkles,
  Wrench,
} from "lucide-react";
import type { NavGroupItem, NavIconName } from "./nav-config";
import styles from "./header.module.css";

const CLOSE_DELAY_MS = 120;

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

function NavIcon({ name }: { name: NavIconName }) {
  const Icon = ICON_MAP[name];
  return <Icon size={18} strokeWidth={1.75} aria-hidden="true" />;
}

export function DesktopDropdown({
  group,
  activeIndicator,
}: {
  group: NavGroupItem;
  activeIndicator?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLLIElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const panelId = useId();

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const closeImmediately = useCallback(() => {
    clearCloseTimer();
    setOpen(false);
  }, [clearCloseTimer]);

  const scheduleClose = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setOpen(false);
    }, CLOSE_DELAY_MS);
  }, [clearCloseTimer]);

  useEffect(() => {
    return () => clearCloseTimer();
  }, [clearCloseTimer]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        closeImmediately();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeImmediately();
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, closeImmediately]);

  return (
    <li
      ref={rootRef}
      className={styles.navItem}
      onMouseEnter={() => {
        clearCloseTimer();
        setOpen(true);
      }}
      onMouseLeave={scheduleClose}
      onBlur={(event) => {
        if (
          event.relatedTarget &&
          rootRef.current &&
          !rootRef.current.contains(event.relatedTarget as Node)
        ) {
          closeImmediately();
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        className={styles.navTrigger}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          clearCloseTimer();
          setOpen((prev) => !prev);
        }}
      >
        <span>{group.label}</span>
        <ChevronDown className={styles.chevron} aria-hidden="true" />
        {activeIndicator}
      </button>

      <div
        id={panelId}
        className={styles.dropdownPanel}
        data-open={open ? "true" : undefined}
        aria-label={`${group.label} links`}
        aria-hidden={!open}
      >
        <ul className={styles.dropdownList}>
          {group.children.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={styles.dropdownLink}
                tabIndex={open ? undefined : -1}
                onNavigate={closeImmediately}
              >
                <span className={styles.dropdownIconWrap}>
                  <NavIcon name={item.icon} />
                </span>
                <span className={styles.dropdownText}>
                  <span className={styles.dropdownLabel}>{item.label}</span>
                  <span className={styles.dropdownDescription}>
                    {item.description}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}

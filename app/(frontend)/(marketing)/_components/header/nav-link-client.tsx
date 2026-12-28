"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isPathMatch } from "./nav-config";
import styles from "./header.module.css";

export function ActiveNavLink({
  href,
  label,
  matchPrefixes,
  className,
}: {
  href: string;
  label: string;
  matchPrefixes?: readonly string[];
  className?: string;
}) {
  const pathname = usePathname();
  const isActive = isPathMatch(pathname, href, matchPrefixes);

  return (
    <Link
      href={href}
      className={className ?? styles.navLink}
      aria-current={isActive ? "page" : undefined}
      data-active={isActive ? "true" : undefined}
    >
      {label}
    </Link>
  );
}

export function ActiveGroupBar({
  matchPrefixes,
}: {
  matchPrefixes: readonly string[];
}) {
  const pathname = usePathname();
  const isActive = matchPrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  if (!isActive) {
    return null;
  }

  return <span aria-hidden="true" className={styles.activeBar} />;
}

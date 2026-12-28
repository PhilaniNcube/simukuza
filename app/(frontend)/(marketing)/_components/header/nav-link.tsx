import { Suspense } from "react";
import Link from "next/link";
import { ActiveGroupBar, ActiveNavLink } from "./nav-link-client";
import styles from "./header.module.css";

function StaticNavLink({
  href,
  label,
  className,
}: {
  href: string;
  label: string;
  className?: string;
}) {
  return (
    <Link href={href} className={className ?? styles.navLink}>
      {label}
    </Link>
  );
}

export function NavLink({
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
  return (
    <Suspense
      fallback={
        <StaticNavLink href={href} label={label} className={className} />
      }
    >
      <ActiveNavLink
        href={href}
        label={label}
        matchPrefixes={matchPrefixes}
        className={className}
      />
    </Suspense>
  );
}

export function GroupActiveIndicator({
  matchPrefixes,
}: {
  matchPrefixes: readonly string[];
}) {
  return (
    <Suspense fallback={null}>
      <ActiveGroupBar matchPrefixes={matchPrefixes} />
    </Suspense>
  );
}

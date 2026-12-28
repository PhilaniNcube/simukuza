import type { ReactNode } from "react";
import { BrandLogo } from "./brand-logo";
import { DesktopNav } from "./desktop-nav";
import { HeaderShell } from "./header-shell";
import { MobileNav } from "./mobile-nav";
import styles from "./header.module.css";

export function SiteHeader({
  desktopAccountSlot,
  mobileAccountSlot,
}: {
  desktopAccountSlot: ReactNode;
  mobileAccountSlot: ReactNode;
}) {
  return (
    <HeaderShell>
      <BrandLogo />
      <DesktopNav />
      <div className={styles.desktopActions}>{desktopAccountSlot}</div>
      <MobileNav accountSlot={mobileAccountSlot} logo={<BrandLogo />} />
    </HeaderShell>
  );
}

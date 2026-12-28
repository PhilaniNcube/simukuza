"use client";

import { useEffect, useState, type ReactNode } from "react";
import styles from "./header.module.css";

const SCROLL_THRESHOLD = 24;

export function HeaderShell({ children }: { children: ReactNode }) {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const syncScroll = () => {
      setIsScrolled(window.scrollY > SCROLL_THRESHOLD);
    };

    syncScroll();
    window.addEventListener("scroll", syncScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", syncScroll);
    };
  }, []);

  return (
    <header
      className={styles.header}
      data-scrolled={isScrolled ? "true" : undefined}
    >
      <a href="#main-content" className={styles.skipLink}>
        Skip to main content
      </a>
      <div className={styles.inner}>{children}</div>
    </header>
  );
}

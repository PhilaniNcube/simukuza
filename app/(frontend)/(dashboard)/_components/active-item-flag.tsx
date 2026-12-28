"use client";

import { usePathname } from "next/navigation";

export function ActiveItemFlag({ href }: { href: string }) {
  const pathname = usePathname();

  return pathname === href ? <span data-active hidden /> : null;
}

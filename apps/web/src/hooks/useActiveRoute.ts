/**
 * @file        apps/web/src/hooks/useActiveRoute.ts
 * @description Route matching with prefix-aware active state.
 */

"use client";

import { usePathname } from "next/navigation";
import { useMemo } from "react";

export function useActiveRoute() {
  const pathname = usePathname();

  return useMemo(() => {
    const isActive = (href: string) => {
      if (href === "/") return pathname === "/";
      return pathname === href || pathname.startsWith(`${href}/`);
    };
    return { pathname, isActive };
  }, [pathname]);
}

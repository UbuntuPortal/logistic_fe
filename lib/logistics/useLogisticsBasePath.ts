"use client";
import { usePathname } from "next/navigation";

export type LogisticsSection = "/bco" | "/ff" | "/admin" | "/carrier";

/**
 * The ported logistics modules are shared by every dashboard, so any internal
 * navigation has to be scoped to the section the user is currently in.
 * Returns "/bco", "/ff", "/admin" or "/carrier".
 */
export function useLogisticsBasePath(): LogisticsSection {
  const pathname = usePathname() ?? "";
  if (pathname.startsWith("/admin")) return "/admin";
  if (pathname.startsWith("/carrier")) return "/carrier";
  if (pathname.startsWith("/ff")) return "/ff";
  return "/bco";
}

/** `useLogisticsBasePath` under the name the store reads more naturally. */
export const useLogisticsSection = useLogisticsBasePath;

/**
 * Rewrites a notification `href` so it lands inside the current dashboard.
 * Platform hrefs arrive as bare routes (`/bookings/UPE-1`); locally-generated
 * ones are already scoped. Anything outside the app is left alone.
 */
export function useLogisticsHref(): (
  href: string | null | undefined
) => string {
  const base = useLogisticsBasePath();
  return href => {
    if (!href) return base;
    if (!href.startsWith("/")) return href;
    if (href === "/" || /^\/(bco|ff|admin|carrier)(\/|$)/.test(href))
      return href;
    return `${base}${href}`;
  };
}

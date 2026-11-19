import {
  BadgeDollarSign,
  Bell,
  CalendarRange,
  ClipboardList,
  HomeIcon,
  LifeBuoy,
  Ship,
} from "lucide-react";
import type { MenuItem } from "@/components/Dashboard/Layouts/Sidebar";

/**
 * The carrier sidebar, in the original carrier portal's order and wording.
 *
 * Deliberately no markup or margin surface: a carrier sees its own rates and
 * bookings, never Ubuntu's pricing behind them. "API Integration" has no
 * carrier-facing endpoint (FE-10), so it is left out; its route renders
 * "Coming soon". Notifications and Support follow the original's items.
 *
 * `awaiting` is the number of bookings waiting for the carrier to accept or
 * reject. The shared Sidebar renders `badge && …`, so zero must be passed as
 * `undefined` or React prints a stray "0".
 */
export function carrierMenuItems(awaiting = 0): MenuItem[] {
  return [
    { name: "Dashboard", icon: HomeIcon, href: "/carrier" },
    { name: "My Vessels", icon: Ship, href: "/carrier/vessels" },
    { name: "My Schedules", icon: CalendarRange, href: "/carrier/schedules" },
    { name: "Submit Rates", icon: BadgeDollarSign, href: "/carrier/rates" },
    {
      name: "Bookings Received",
      icon: ClipboardList,
      href: "/carrier/bookings",
      badge: awaiting > 0 ? (awaiting > 99 ? "99+" : awaiting) : undefined,
    },
    { name: "Notifications", icon: Bell, href: "/carrier/notifications" },
    { name: "Support", icon: LifeBuoy, href: "/carrier/support" },
  ];
}

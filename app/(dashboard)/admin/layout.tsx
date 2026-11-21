"use client";
import React, { useState } from "react";
import Header from "@/components/Dashboard/Layouts/Header";
import { NotificationBell } from "@/components/logistics/common/NotificationBell";
import { useAdminSession } from "@/lib/logistics/admin/queries";

/** The real unread count (ADM-02) in place of the header's placeholder bell. */
function AdminNotificationBell() {
  const { isAdmin } = useAdminSession();
  return (
    <NotificationBell enabled={isAdmin} inboxHref="/admin/notifications" />
  );
}
import Sidebar from "@/components/Dashboard/Layouts/Sidebar";
import {
  UserProfileProvider,
  useUserProfileContext,
} from "@/contexts/UserProfileProvider";
import {
  HomeIcon,
  ShipWheel,
  ClipboardList,
  BadgeDollarSign,
  PercentSquare,
  Bell,
  LifeBuoy,
  Users,
  Building2,
  CalendarDays,
  ScrollText,
  Receipt,
  Percent,
  Ship,
} from "lucide-react";
import { DataStoreProvider } from "@/lib/logistics/store";
import LogisticsReferenceHydrator from "@/components/logistics/LogisticsReferenceHydrator";

function LayoutContent({ children }: Readonly<{ children: React.ReactNode }>) {
  const { profile: userProfile } = useUserProfileContext();
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const toggleCollapse = () => setIsCollapsed(!isCollapsed);
  const toggleSidebar = () => setSidebarOpen(!isSidebarOpen);

  const menuItems = [
    { name: "Overview", icon: HomeIcon, href: "/admin" },
    {
      name: "Operations",
      icon: ShipWheel,
      children: [
        { name: "All Bookings", icon: ClipboardList, href: "/admin/bookings" },
        {
          name: "Published Rates",
          icon: BadgeDollarSign,
          href: "/admin/rates",
        },
        { name: "Markup Queue", icon: PercentSquare, href: "/admin/markup" },
        { name: "Invoices", icon: Receipt, href: "/admin/invoices" },
      ],
    },
    { name: "Carriers", icon: Building2, href: "/admin/carriers" },
    { name: "Schedules", icon: CalendarDays, href: "/admin/schedules" },
    { name: "Vessels", icon: Ship, href: "/admin/vessels" },
    {
      name: "Markup Policies",
      icon: Percent,
      href: "/admin/markup-policies",
    },
    { name: "Audit Logs", icon: ScrollText, href: "/admin/audit-logs" },
    { name: "Notifications", icon: Bell, href: "/admin/notifications" },
    { name: "Users", icon: Users, href: "/admin/users" },
    { name: "Support", icon: LifeBuoy, href: "/admin/support" },
  ];

  return (
    <main className="min-h-screen bg-gray-100">
      <div className="flex h-screen">
        <Sidebar
          isOpen={isSidebarOpen}
          toggleSidebar={toggleSidebar}
          menuItems={menuItems}
          isCollapsed={isCollapsed}
          onToggleCollapse={toggleCollapse}
        />
        <div className="flex w-full flex-col overflow-hidden">
          <Header
            toggleSidebar={toggleSidebar}
            role={userProfile?.role || "admin"}
            isCollapsed={isCollapsed}
            onToggleCollapse={toggleCollapse}
            notificationSlot={<AdminNotificationBell />}
          />
          <section className="hide-scrollbar flex-1 overflow-auto">
            {children}
          </section>
        </div>
      </div>
    </main>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <UserProfileProvider>
      <DataStoreProvider>
        <LayoutContent>
          <LogisticsReferenceHydrator />
          {children}
        </LayoutContent>
      </DataStoreProvider>
    </UserProfileProvider>
  );
}

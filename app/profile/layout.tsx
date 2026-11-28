"use client";
import React, { useState } from "react";
import Header from "@/components/Dashboard/Layouts/Header";
import Sidebar from "@/components/Dashboard/Layouts/Sidebar";
import { usePathname } from "next/navigation";
import { Toaster } from "@/components/ui/sonner";
import {
  UserProfileProvider,
  useUserProfileContext,
} from "@/contexts/UserProfileProvider";

import {
  ChartColumn,
  User,
  HomeIcon,
  ShoppingCart,
  ShipWheel,
  Map,
  ChartBarIncreasing,
  SlidersHorizontalIcon,
  Cable,
  MessageSquareText,
} from "lucide-react";

function LayoutContent({ children }: { children: React.ReactNode }) {
  const { profile, isLoading } = useUserProfileContext(); // Get from context
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const toggleCollapse = () => setIsCollapsed(!isCollapsed);
  const toggleSidebar = () => setSidebarOpen(!isSidebarOpen);
  const pathname = usePathname();

  const excludePaths = ["/ff/vendors/create"];
  const shouldExclude = excludePaths.includes(pathname);

  // Use profile.role from context
  const menuItems =
    profile?.role === "freight_forwarder"
      ? [
          { name: "Dashboard", icon: HomeIcon, href: "/ff" },
          { name: "Request", icon: User, href: "/ff/request" },
          {
            name: "Chartering",
            icon: ChartBarIncreasing,
            href: "/ff/chartering",
          },
          { name: "Shipments", icon: ShipWheel, href: "/ff/shipments" },
          { name: "Tracking", icon: Map, href: "/ff/tracking" },
          { name: "Vendors/LSPs", icon: ShoppingCart, href: "/ff/vendors" },
          { name: "Workflows", icon: Cable, href: "/ff/workflow" },
          { name: "Analytics", icon: ChartColumn, href: "/ff/analytics" },
          {
            name: "Settings",
            icon: SlidersHorizontalIcon,
            href: "/ff/settings",
          },
          {
            name: "Help Center",
            icon: MessageSquareText,
            href: "/ff/help-center",
          },
        ]
      : [
          { name: "Dashboard", icon: HomeIcon, href: "/bco" },
          { name: "Requests", icon: User, href: "/bco/requests" },
          { name: "Shipments", icon: ShipWheel, href: "/bco/shipments" },
          {
            name: "Settings",
            icon: SlidersHorizontalIcon,
            href: "/bco/settings",
          },
          {
            name: "Help Center",
            icon: MessageSquareText,
            href: "/bco/help-center",
          },
        ];

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 p-6 md:p-8">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="bg-gray-100">
      <div className="flex h-screen">
        {!shouldExclude && (
          <Sidebar
            isOpen={isSidebarOpen}
            toggleSidebar={toggleSidebar}
            menuItems={menuItems}
            isCollapsed={isCollapsed}
            onToggleCollapse={toggleCollapse}
          />
        )}
        <div className="flex w-full flex-col overflow-hidden">
          {!shouldExclude && (
            <Header
              toggleSidebar={toggleSidebar}
              role={profile?.role || "ff"}
              isCollapsed={isCollapsed}
              onToggleCollapse={toggleCollapse}
            />
          )}
          <section className="hide-scrollbar flex-1 overflow-auto">
            {children}
            <Toaster />
          </section>
        </div>
      </div>
    </div>
  );
}

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <UserProfileProvider>
      <LayoutContent>{children}</LayoutContent>
    </UserProfileProvider>
  );
}

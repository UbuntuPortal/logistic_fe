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
  MessageCircle,
  WalletIcon,
} from "lucide-react";

function LayoutContent({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { profile: userProfile, isLoading } = useUserProfileContext();
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const toggleCollapse = () => setIsCollapsed(!isCollapsed);

  const toggleSidebar = () => setSidebarOpen(!isSidebarOpen);
  const pathname = usePathname();

  const excludePaths: string[] = [];
  const shouldExclude = excludePaths.includes(pathname);

  const menuItems = [
    { name: "Dashboard", icon: HomeIcon, href: "/ff" },
    { name: "Request", icon: User, href: "/ff/request" },
    { name: "Chartering", icon: ChartBarIncreasing, href: "/ff/chartering" },
    { name: "Shipments", icon: ShipWheel, href: "/ff/shipments" },
    { name: "Tracking", icon: Map, href: "/ff/tracking" },
    { name: "Vendors/LSPs", icon: ShoppingCart, href: "/ff/vendors" },
    { name: "Wallet", icon: WalletIcon, href: "/ff/wallet" },
    { name: "Messaging", icon: MessageCircle, href: "/ff/messaging" },
    { name: "Workflows", icon: Cable, href: "/ff/workflow" },
    { name: "Analytics", icon: ChartColumn, href: "/ff/analytics" },
    { name: "Settings", icon: SlidersHorizontalIcon, href: "/ff/settings" },
    { name: "Help Center", icon: MessageSquareText, href: "/ff/help-center" },
  ];

  return (
    <main className="min-h-screen bg-gray-100">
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
              role={userProfile?.role || "ff"}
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
    </main>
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

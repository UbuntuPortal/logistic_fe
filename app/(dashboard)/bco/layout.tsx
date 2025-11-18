"use client";
import React, { useState } from "react";
import Header from "@/components/Dashboard/Layouts/Header";
import Sidebar from "@/components/Dashboard/Layouts/Sidebar";
import { usePathname } from "next/navigation";
import {
  UserProfileProvider,
  useUserProfileContext,
} from "@/contexts/UserProfileProvider";
import {
  HomeIcon,
  MessageCircle,
  MessageSquareText,
  ShipWheel,
  SlidersHorizontalIcon,
  User,
  WalletIcon,
} from "lucide-react";

function LayoutContent({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { profile: userProfile } = useUserProfileContext();
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const toggleCollapse = () => setIsCollapsed(!isCollapsed);
  const toggleSidebar = () => setSidebarOpen(!isSidebarOpen);
  const pathname = usePathname();

  const excludePaths = ["/bco/vendors-lsp/add-vendor", "/bco/request/create"];
  const shouldExclude = excludePaths.includes(pathname);

  const menuItems = [
    { name: "Dashboard", icon: HomeIcon, href: "/bco" },
    // { name: "Request", icon: User, href: "/bco/request" },
    { name: "Requests", icon: User, href: "/bco/requests" },
    { name: "Shipments", icon: ShipWheel, href: "/bco/shipments" },
    { name: "Wallet", icon: WalletIcon, href: "/bco/wallet" },
    // { name: "Vendors/LSPs", icon: ShoppingCart, href: "/bco/vendors-lsp" },
    // { name: "Workflows", icon: Cable, href: "/bco/workflows" },
    { name: "Messaging", icon: MessageCircle, href: "/bco/messaging" },
    // { name: "Analytics", icon: ChartColumn, href: "/bco/analytics" },
    { name: "Settings", icon: SlidersHorizontalIcon, href: "/bco/settings" },
    { name: "Help Center", icon: MessageSquareText, href: "/bco/help-center" },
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
              role={userProfile?.role || "bco"}
              isCollapsed={isCollapsed}
              onToggleCollapse={toggleCollapse}
            />
          )}
          <section className="hide-scrollbar flex-1 overflow-auto">
            {children}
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

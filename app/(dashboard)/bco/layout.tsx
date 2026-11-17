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
  PackagePlus,
  ClipboardList,
  Map,
  FileText,
  Container,
  BadgeDollarSign,
  CalendarClock,
  LifeBuoy,
} from "lucide-react";
import { DataStoreProvider } from "@/lib/logistics/store";
import LogisticsReferenceHydrator from "@/components/logistics/LogisticsReferenceHydrator";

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
    {
      name: "Shipments",
      icon: ShipWheel,
      children: [
        { name: "My Shipments", icon: ShipWheel, href: "/bco/shipments" },
        { name: "Book Shipment", icon: PackagePlus, href: "/bco/book" },
        { name: "My Bookings", icon: ClipboardList, href: "/bco/bookings" },
        { name: "Track Shipment", icon: Map, href: "/bco/tracking" },
        { name: "Documents", icon: FileText, href: "/bco/documents" },
      ],
    },
    {
      name: "Rates & Schedules",
      icon: Container,
      children: [
        { name: "Rate Finder", icon: BadgeDollarSign, href: "/bco/rates" },
        {
          name: "Schedule Explorer",
          icon: CalendarClock,
          href: "/bco/schedules",
        },
      ],
    },
    { name: "Payments", icon: WalletIcon, href: "/bco/payments" },
    { name: "Wallet", icon: WalletIcon, href: "/bco/wallet" },
    // { name: "Vendors/LSPs", icon: ShoppingCart, href: "/bco/vendors-lsp" },
    // { name: "Workflows", icon: Cable, href: "/bco/workflows" },
    { name: "Chats", icon: MessageCircle, href: "/bco/chat" },
    // { name: "Analytics", icon: ChartColumn, href: "/bco/analytics" },
    { name: "Settings", icon: SlidersHorizontalIcon, href: "/bco/settings" },
    { name: "Help Center", icon: MessageSquareText, href: "/bco/help-center" },
    { name: "Support", icon: LifeBuoy, href: "/bco/support" },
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
      <DataStoreProvider>
        <LayoutContent>
          <LogisticsReferenceHydrator />
          {children}
        </LayoutContent>
      </DataStoreProvider>
    </UserProfileProvider>
  );
}

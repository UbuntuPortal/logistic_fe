"use client";
import React, { useState } from "react";
import Header from "@/components/Dashboard/Layouts/Header";
import Sidebar from "@/components/Dashboard/Layouts/Sidebar";
import { usePathname } from "next/navigation";
import { Toaster } from "@/components/ui/sonner";
import { UserProfileProvider } from "@/contexts/UserProfileProvider";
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
  PackagePlus,
  ClipboardList,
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
    {
      name: "Shipments",
      icon: ShipWheel,
      children: [
        { name: "My Shipments", icon: ShipWheel, href: "/ff/shipments" },
        { name: "Book Shipment", icon: PackagePlus, href: "/ff/book" },
        { name: "My Bookings", icon: ClipboardList, href: "/ff/bookings" },
        { name: "Track Shipment", icon: Map, href: "/ff/track" },
        { name: "Documents", icon: FileText, href: "/ff/documents" },
      ],
    },
    {
      name: "Rates & Schedules",
      icon: Container,
      children: [
        { name: "Rate Finder", icon: BadgeDollarSign, href: "/ff/rates" },
        {
          name: "Schedule Explorer",
          icon: CalendarClock,
          href: "/ff/schedules",
        },
      ],
    },
    { name: "Payments", icon: WalletIcon, href: "/ff/payments" },
    { name: "Vendors/LSPs", icon: ShoppingCart, href: "/ff/vendors" },
    { name: "Wallet", icon: WalletIcon, href: "/ff/wallet" },
    { name: "Chats", icon: MessageCircle, href: "/ff/chat" },
    { name: "Workflows", icon: Cable, href: "/ff/workflow" },
    { name: "Analytics", icon: ChartColumn, href: "/ff/analytics" },
    { name: "Settings", icon: SlidersHorizontalIcon, href: "/ff/settings" },
    { name: "Help Center", icon: MessageSquareText, href: "/ff/help-center" },
    { name: "Support", icon: LifeBuoy, href: "/ff/support" },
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
              role="ff"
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
      <DataStoreProvider>
        <LayoutContent>
          <LogisticsReferenceHydrator />
          {children}
        </LayoutContent>
      </DataStoreProvider>
    </UserProfileProvider>
  );
}

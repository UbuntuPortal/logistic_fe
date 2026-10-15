"use client";
import React, { useState } from "react";
import Header from "@/components/Dashboard/Layouts/Header";
import Sidebar from "@/components/Dashboard/Layouts/Sidebar";
import {
  UserProfileProvider,
  useUserProfileContext,
} from "@/contexts/UserProfileProvider";
import {
  HomeIcon,
  ShipWheel,
  BadgeDollarSign,
  CalendarClock,
  Container,
  PlugZap,
  SlidersHorizontalIcon,
  MessageSquareText,
  LifeBuoy,
} from "lucide-react";
import { DataStoreProvider } from "@/lib/logistics/store";
import LogisticsReferenceHydrator from "@/components/logistics/LogisticsReferenceHydrator";

function LayoutContent({ children }: Readonly<{ children: React.ReactNode }>) {
  const { profile: userProfile } = useUserProfileContext();
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const toggleCollapse = () => setIsCollapsed(!isCollapsed);
  const toggleSidebar = () => setSidebarOpen(!isSidebarOpen);

  // Deliberately no markup or margin surface: a carrier sees its own rates and
  // bookings, never Ubuntu's pricing behind them.
  const menuItems = [
    { name: "Dashboard", icon: HomeIcon, href: "/carrier" },
    { name: "My Rates", icon: BadgeDollarSign, href: "/carrier/rates" },
    { name: "Bookings", icon: ShipWheel, href: "/carrier/bookings" },
    { name: "Schedules", icon: CalendarClock, href: "/carrier/schedules" },
    { name: "Vessels", icon: Container, href: "/carrier/vessels" },
    { name: "Integration", icon: PlugZap, href: "/carrier/integration" },
    {
      name: "Settings",
      icon: SlidersHorizontalIcon,
      href: "/carrier/settings",
    },
    {
      name: "Help Center",
      icon: MessageSquareText,
      href: "/carrier/help-center",
    },
    { name: "Support", icon: LifeBuoy, href: "/carrier/support" },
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
            role={userProfile?.role || "carrier"}
            isCollapsed={isCollapsed}
            onToggleCollapse={toggleCollapse}
          />
          <section className="hide-scrollbar flex-1 overflow-auto">
            {children}
          </section>
        </div>
      </div>
    </main>
  );
}

export default function CarrierLayout({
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

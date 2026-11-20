"use client";
import React, { useState } from "react";
import Header from "@/components/Dashboard/Layouts/Header";
import Sidebar from "@/components/Dashboard/Layouts/Sidebar";
import {
  UserProfileProvider,
  useUserProfileContext,
} from "@/contexts/UserProfileProvider";
// The store is kept only for reference data (ports, container types) used by
// the rate and schedule forms. Carrier rates, bookings, vessels, schedules and
// notifications are server state —
// see `lib/logistics/carrier/queries.ts`.
import { DataStoreProvider } from "@/lib/logistics/store";
import LogisticsReferenceHydrator from "@/components/logistics/LogisticsReferenceHydrator";
import { CarrierAccountGate } from "@/components/logistics/carrier/CarrierAccountGate";
import { CarrierNotificationBell } from "@/components/logistics/carrier/CarrierNotifications";
import { carrierMenuItems } from "@/components/logistics/carrier/carrierMenu";
import {
  canCarrierAct,
  useCarrierBookings,
} from "@/lib/logistics/carrier/queries";

function LayoutContent({ children }: Readonly<{ children: React.ReactNode }>) {
  const { profile: userProfile } = useUserProfileContext();
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const toggleCollapse = () => setIsCollapsed(!isCollapsed);
  const toggleSidebar = () => setSidebarOpen(!isSidebarOpen);

  // Shares the bookings query (and its cache) with the dashboard and inbox.
  const bookings = useCarrierBookings();
  const menuItems = carrierMenuItems(
    (bookings.data ?? []).filter(canCarrierAct).length
  );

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
            notificationSlot={<CarrierNotificationBell />}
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
        <CarrierAccountGate>
          <LayoutContent>
            <LogisticsReferenceHydrator />
            {children}
          </LayoutContent>
        </CarrierAccountGate>
      </DataStoreProvider>
    </UserProfileProvider>
  );
}

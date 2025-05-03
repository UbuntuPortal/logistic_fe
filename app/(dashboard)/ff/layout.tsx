"use client";
import React, { useState } from "react";
import Header from "@/components/Dashboard/Layouts/Header";
import Sidebar from "@/components/Dashboard/Layouts/Sidebar";
import { usePathname } from "next/navigation";
import {
  ChartColumn,
  User,
  HomeIcon,
  ShoppingCart,
  ShipWheel,
  SlidersHorizontalIcon,
  Cable,
  MessageSquareText,
} from "lucide-react";

export default function Rootayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => setSidebarOpen(!isSidebarOpen);
  const pathname = usePathname();

  const excludePaths = ["/vendors-lsp/add-vendor"];
  const shouldExclude = excludePaths.includes(pathname);

  const menuItems = [
    { name: "Dashboard", icon: HomeIcon, href: "/ff/dashboard" },
    { name: "Request", icon: User, href: "/ff/request" },
    { name: "Chartering", icon: ShipWheel, href: "/ff/shipments" },
    { name: "Shipments", icon: ShipWheel, href: "/ff/shipments" },
    { name: "Tracking", icon: ShipWheel, href: "/ff/shipments" },
    { name: "Vendors/LSPs", icon: ShoppingCart, href: "/ff/vendors-lsp" },
    { name: "Workflows", icon: Cable, href: "/ff/workflows" },
    { name: "Analytics", icon: ChartColumn, href: "/ff/analytics" },
    { name: "Settings", icon: SlidersHorizontalIcon, href: "/ff/settings" },
    { name: "Help Center", icon: MessageSquareText, href: "/ff/help-center" },
  ];

  return (
    <main className="bg-gray-100 min-h-screen">
      <div className="h-screen flex">
        {!shouldExclude && (
          <Sidebar
            isOpen={isSidebarOpen}
            toggleSidebar={toggleSidebar}
            menuItems={menuItems}
          />
        )}
        <div className="w-full overflow-hidden flex flex-col">
          {!shouldExclude && <Header toggleSidebar={toggleSidebar} />}
          <section className="overflow-auto flex-1 hide-scrollbar">
            {children}
          </section>
        </div>
      </div>
    </main>
  );
}

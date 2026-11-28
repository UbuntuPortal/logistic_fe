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
  MessageCircle,
} from "lucide-react";
import { UserProfileProvider } from "@/contexts/UserProfileProvider";

function Rootayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const toggleCollapse = () => setIsCollapsed(!isCollapsed);
  const toggleSidebar = () => setSidebarOpen(!isSidebarOpen);
  const pathname = usePathname();

  const excludePaths = ["/vendors-lsp/add-vendor"];
  const shouldExclude = excludePaths.includes(pathname);

  const menuItems = [
    { name: "Dashboard", icon: HomeIcon, href: "/lsp" },
    { name: "Request", icon: User, href: "/lsp/request" },
    { name: "Shipments", icon: ShipWheel, href: "/lsp/shipments" },
    { name: "Vendors/LSPs", icon: ShoppingCart, href: "/lsp/vendors-lsp" },
    { name: "Messaging", icon: MessageCircle, href: "/bco/messaging" },
    { name: "Workflows", icon: Cable, href: "/lsp/workflows" },
    { name: "Analytics", icon: ChartColumn, href: "/lsp/analytics" },
    { name: "Settings", icon: SlidersHorizontalIcon, href: "/lsp/settings" },
    { name: "Help Center", icon: MessageSquareText, href: "/lsp/help-center" },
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
            <Header toggleSidebar={toggleSidebar} role="lsp" />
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
      <Rootayout>{children}</Rootayout>
    </UserProfileProvider>
  );
}

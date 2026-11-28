"use client";
import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Dashboard/Layouts/Header";
import Sidebar from "@/components/Dashboard/Layouts/Sidebar";
import { usePathname } from "next/navigation";
import { Toaster } from "@/components/ui/sonner";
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

interface Role {
  role: "beneficial_cargo_owner" | "freight_forwarder";
}

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session } = useSession();
  const { toast } = useToast();
  const [userRole, setUserRole] = useState<Role | string>("freight_forwarder");
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const toggleCollapse = () => setIsCollapsed(!isCollapsed);

  const toggleSidebar = () => setSidebarOpen(!isSidebarOpen);
  const pathname = usePathname();

  useEffect(() => {
    const fetchProfile = async () => {
      if (!session?.user?.accessToken) return;

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_AUTH_API_URL}/auth/profile/`,
          {
            headers: {
              Authorization: `Bearer ${session.user.accessToken}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch profile");
        }

        const data = await response.json();
        setUserRole(data.role);
      } catch {
        toast({
          title: "Error",
          description: "Failed to fetch profile data",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [session, toast]);

  const excludePaths = ["/ff/vendors/create"];
  const shouldExclude = excludePaths.includes(pathname);

  const menuItems =
    userRole === "freight_forwarder"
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
          // { name: "Request", icon: User, href: "/bco/request" },
          { name: "Requests", icon: User, href: "/bco/requests" },
          { name: "Shipments", icon: ShipWheel, href: "/bco/shipments" },
          // { name: "Vendors/LSPs", icon: ShoppingCart, href: "/bco/vendors-lsp" },
          // { name: "Workflows", icon: Cable, href: "/bco/workflows" },
          { name: "Analytics", icon: ChartColumn, href: "/bco/analytics" },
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
          {!shouldExclude && <Header toggleSidebar={toggleSidebar} role="ff" />}
          <section className="hide-scrollbar flex-1 overflow-auto">
            {children}
            <Toaster />
          </section>
        </div>
      </div>
    </div>
  );
}

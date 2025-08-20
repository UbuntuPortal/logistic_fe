"use client";
import type React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

// Define types for the menu items
export interface MenuItem {
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
  badge?: string | number;
}

interface SidebarProps {
  isOpen: boolean;
  toggleSidebar: () => void;
  menuItems: MenuItem[];
  logo?: {
    src: string;
    alt: string;
    width?: number;
    height?: number;
  };
  footerText?: {
    copyright: string;
    rightsReserved: string;
  };
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export default function Sidebar({
  isOpen,
  toggleSidebar,
  menuItems,
  logo = {
    src: "/portexperience.png",
    alt: "logo",
    width: 120,
    height: 40,
  },
  footerText = {
    copyright: `UbuntuPortal © ${new Date().getFullYear()}`,
    rightsReserved: "All Rights Reserved",
  },
  isCollapsed = false,
  onToggleCollapse,
}: SidebarProps) {
  const pathname = usePathname();

  const isActive = (href: string) => pathname === href;

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          "fixed z-50 flex h-screen flex-col border-r border-gray-200 bg-white shadow-lg transition-all duration-300 ease-in-out md:static md:shadow-none",
          isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0",
          isCollapsed ? "w-20" : "w-64"
        )}
      >
        {/* Header */}
        <div className="border-b border-gray-100 p-4">
          <div className="flex items-center justify-between">
            {!isCollapsed && (
              <div className="items-centern flex justify-center gap-2">
                <Image
                  width={logo.width}
                  height={logo.height}
                  src={logo.src || "/placeholder.svg"}
                  alt={logo.alt}
                  className="h-8 w-auto"
                  priority
                />
                <h1 className="font-semibold text-primary">Ubuntu Africa</h1>
              </div>
            )}

            {/* Mobile close button */}
            <button
              onClick={toggleSidebar}
              className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 md:hidden"
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Desktop collapse button */}
            {onToggleCollapse && (
              <button
                onClick={onToggleCollapse}
                className="hidden rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 md:flex"
                aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              >
                {isCollapsed ? (
                  <ChevronRight className="h-4 w-4" />
                ) : (
                  <ChevronLeft className="h-4 w-4" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4">
          <ul className="space-y-2">
            {menuItems.map(item => {
              const isItemActive = isActive(item.href);
              return (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    onClick={() => {
                      if (window.innerWidth < 768) {
                        toggleSidebar();
                      }
                    }}
                    className={cn(
                      "group relative flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
                      isItemActive
                        ? "bg-primary/20 text-primary shadow-sm"
                        : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                    )}
                  >
                    <item.icon
                      className={cn(
                        "h-5 w-5 flex-shrink-0 transition-colors",
                        isItemActive
                          ? "text-primary"
                          : "text-gray-400 group-hover:text-gray-600",
                        isCollapsed ? "mx-auto" : "mr-5"
                      )}
                    />

                    {!isCollapsed && (
                      <>
                        <span className="truncate">{item.name}</span>
                        {item.badge && (
                          <span className="ml-auto rounded-full bg-blue-100 px-4 py-0.5 text-xs font-medium text-primary">
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}

                    {/* Active indicator */}
                    {isItemActive && (
                      <div className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-primary" />
                    )}

                    {/* Tooltip for collapsed state */}
                    {isCollapsed && (
                      <div className="invisible absolute left-full z-50 ml-2 whitespace-nowrap rounded bg-primary px-4 py-1 text-xs text-white opacity-0 transition-all duration-200 group-hover:visible group-hover:opacity-100">
                        {item.name}
                        <div className="absolute left-0 top-1/2 -translate-x-1 -translate-y-1/2 border-4 border-transparent border-r-primary" />
                      </div>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer */}
        {!isCollapsed && (
          <div className="border-t border-gray-100 p-4">
            <div className="text-center text-xs leading-relaxed text-gray-500">
              <div className="font-medium">{footerText.copyright}</div>
              <div>{footerText.rightsReserved}</div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

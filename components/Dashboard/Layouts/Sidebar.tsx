"use client";
import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/utils";

// Define types for the menu items
export interface MenuItem {
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
  badge?: string | number;
  children?: MenuItem[];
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
}: SidebarProps) {
  const pathname = usePathname();

  const isActive = (href?: string) =>
    href ? pathname === href || pathname.startsWith(`${href}/`) : false;

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    menuItems.forEach(item => {
      if (item.children?.some(child => isActive(child.href))) {
        initial[item.name] = true;
      }
    });
    return initial;
  });

  const toggleGroup = (name: string) =>
    setOpenGroups(prev => ({ ...prev, [name]: !prev[name] }));

  const NavLink = ({ item }: { item: MenuItem }) => {
    const itemActive = isActive(item.href);
    return (
      <Link
        href={item.href ?? "#"}
        onClick={() => {
          if (window.innerWidth < 768 || isCollapsed) {
            toggleSidebar();
          }
        }}
        className={cn(
          "group relative flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
          itemActive
            ? "bg-primary/20 text-primary shadow-sm"
            : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
        )}
      >
        {item.icon && (
          <item.icon
            className={cn(
              "mr-5 h-5 w-5 flex-shrink-0 transition-colors",
              itemActive
                ? "text-primary"
                : "text-gray-400 group-hover:text-gray-600"
            )}
          />
        )}

        <span className="truncate">{item.name}</span>
        {item.badge && (
          <span className="ml-auto rounded-full bg-blue-100 px-4 py-0.5 text-xs font-medium text-primary">
            {item.badge}
          </span>
        )}

        {/* Active indicator */}
        {itemActive && (
          <div className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-primary" />
        )}
      </Link>
    );
  };

  return (
    <>
      {/* Overlay for mobile and for desktop when collapsed */}
      {isOpen && (
        <div
          className={cn(
            "fixed inset-0 z-40 bg-black/50",
            isCollapsed ? "" : "md:hidden"
          )}
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          "fixed z-50 flex h-screen flex-col border-r border-gray-200 bg-white shadow-lg transition-all duration-300 ease-in-out",
          // When not collapsed, behave like a static sidebar on md+; when collapsed, always be an overlay
          isCollapsed ? "" : "md:static md:shadow-none",
          isCollapsed
            ? isOpen
              ? "translate-x-0"
              : "-translate-x-full"
            : isOpen
              ? "translate-x-0"
              : "-translate-x-full md:translate-x-0",
          "w-64"
        )}
      >
        {/* Header */}
        <div className="border-b border-gray-100 p-4">
          <div className="flex items-center justify-between">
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

            {/* Mobile close button */}
            <button
              onClick={toggleSidebar}
              className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 md:hidden"
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Controls moved to Header to avoid duplication */}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4">
          <ul className="space-y-2">
            {menuItems.map(item =>
              item.children?.length ? (
                <li key={item.name} className="space-y-1">
                  <button
                    type="button"
                    onClick={() => toggleGroup(item.name)}
                    aria-expanded={openGroups[item.name] ?? false}
                    className={cn(
                      "group flex w-full items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
                      openGroups[item.name] &&
                        item.children.some(ch => isActive(ch.href))
                        ? "text-primary"
                        : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                    )}
                  >
                    <item.icon
                      className={cn(
                        "mr-5 h-5 w-5 flex-shrink-0 transition-colors",
                        openGroups[item.name]
                          ? "text-primary"
                          : "text-gray-400 group-hover:text-gray-600"
                      )}
                    />
                    <span className="flex-1 truncate text-left">
                      {item.name}
                    </span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 transition-transform duration-200",
                        openGroups[item.name] ? "rotate-180" : ""
                      )}
                    />
                  </button>

                  {openGroups[item.name] && (
                    <ul className="ml-[22px] space-y-1 border-l border-primary/10 pl-3">
                      {item.children.map(child => (
                        <li key={child.name}>
                          <NavLink item={child} />
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ) : (
                <li key={item.name}>
                  <NavLink item={item} />
                </li>
              )
            )}
          </ul>
        </nav>

        {/* Footer */}
        <div className="border-t border-gray-100 p-4">
          <div className="text-center text-xs leading-relaxed text-gray-500">
            <div className="font-medium">{footerText.copyright}</div>
            <div>{footerText.rightsReserved}</div>
          </div>
        </div>
      </div>
    </>
  );
}

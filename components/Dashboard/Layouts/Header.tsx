"use client";
import type React from "react";
import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import {
  Menu,
  Search,
  Bell,
  User,
  Settings,
  X,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import LogoutButton from "@/components/auth/Logout";
import { useUserProfileContext } from "@/contexts/UserProfileProvider";
import { NotificationDropdown } from "@/components/notifications/NotificationDropdown";
import { ConnectionStatus } from "@/components/notifications/ConnectionStatus";
// import { useNotificationStore } from "@/stores/notificationStore";
import { useSession } from "next-auth/react";

interface HeaderProps {
  toggleSidebar: () => void;
  notifications?: number;
  role?: string;
  onSearch?: (query: string) => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  /** Replaces the default bell, e.g. with an API-backed one. */
  notificationSlot?: React.ReactNode;
}

function Header({
  toggleSidebar,
  notifications = 3,
  role = "ff",
  onSearch,
  isCollapsed = false,
  onToggleCollapse,
  notificationSlot,
}: HeaderProps) {
  // Safely get the profile
  let profile = null;
  try {
    const context = useUserProfileContext();
    profile = context.profile;
  } catch {
    // If context is not available, profile stays null
    console.warn("Header used outside UserProfileProvider");
  }

  const [isScrolled, setIsScrolled] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const username = profile?.username;
  const email = profile?.email;
  const company_logo = profile?.company_logo;

  // Get session and notification data
  const { data: session } = useSession();
  // const { getUnreadCount } = useNotificationStore();

  // Check if current user is freight forwarder and get real-time notifications
  const isFreightForwarder = session?.user?.role === "freight_forwarder";
  // const realTimeNotifications = isFreightForwarder ? getUnreadCount() : 0;

  const initials = username
    ?.split(" ")
    .filter(Boolean)
    .map(word => word[0])
    .join("")
    .toUpperCase();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (searchOpen && searchRef.current) {
      searchRef.current.focus();
    }
  }, [searchOpen]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch && searchQuery.trim()) {
      onSearch(searchQuery.trim());
    }
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-30 w-full border-b bg-white/95 backdrop-blur transition-all duration-200 supports-[backdrop-filter]:bg-white/60",
        isScrolled ? "border-gray-200 shadow-sm" : "border-transparent"
      )}
    >
      <div className="flex h-16 items-center justify-between px-4 md:px-6">
        {/* Left section */}
        <div className="flex items-center gap-2">
          {isCollapsed && (
            <button
              onClick={toggleSidebar}
              className="inline-flex items-center justify-center rounded-md p-2 text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Open sidebar overlay"
              title="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          )}
          <button
            onClick={onToggleCollapse}
            className="hidden items-center justify-center rounded-md p-2 text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 md:inline-flex"
            aria-label="Pin sidebar"
            title="Pin sidebar"
          >
            {isCollapsed ? (
              <ChevronRight className="h-5 w-5" />
            ) : (
              <ChevronLeft className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Center section - Search */}
        <div className="flex flex-1 justify-center px-4">
          <div
            className={cn(
              "w-full max-w-lg transition-all duration-200",
              searchOpen ? "block" : "hidden sm:block"
            )}
          >
            <form onSubmit={handleSearch} className="relative">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  ref={searchRef}
                  type="text"
                  placeholder="Search anything..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-gray-50 py-2 pl-10 pr-4 text-sm transition-colors placeholder:text-gray-500 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                {searchOpen && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      setSearchQuery("");
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 sm:hidden"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* Right section */}
        <div className="flex items-center gap-2">
          {/* Mobile search toggle */}
          {!searchOpen && (
            <button
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center justify-center rounded-md p-2 text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 sm:hidden"
              aria-label="Open search"
            >
              <Search className="h-5 w-5" />
            </button>
          )}

          {/* Notifications - Real-time for FFs */}
          {notificationSlot ? (
            notificationSlot
          ) : isFreightForwarder ? (
            <NotificationDropdown />
          ) : (
            <button className="relative inline-flex items-center justify-center rounded-md p-2 text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500">
              <Bell className="h-5 w-5" />
              {notifications > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-medium text-white">
                  {notifications > 9 ? "9+" : notifications}
                </span>
              )}
              <span className="sr-only">
                {notifications} unread notifications
              </span>
            </button>
          )}

          {/* Connection Status for FFs (Development only) */}
          {isFreightForwarder && process.env.NODE_ENV === "development" && (
            <ConnectionStatus />
          )}

          {/* User menu */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 rounded-md p-2 text-sm transition-colors hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-expanded={dropdownOpen}
              aria-haspopup="true"
            >
              <Avatar>
                <AvatarImage
                  src={company_logo || "https://github.com/shadcn.png"}
                />
                <AvatarFallback>{initials || "U"}</AvatarFallback>
              </Avatar>
              <div className="hidden text-left sm:block">
                <div className="font-medium text-gray-900">
                  {username || "User"}
                </div>
                <div className="text-xs text-gray-500">{email || ""}</div>
              </div>
              <ChevronDown
                className={cn(
                  "h-4 w-4 text-gray-400 transition-transform duration-200",
                  dropdownOpen && "rotate-180"
                )}
              />
            </button>

            {/* Dropdown menu */}
            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-56 origin-top-right rounded-lg bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                <div className="border-b border-gray-100 px-4 py-3">
                  <p className="text-sm font-medium text-gray-900">
                    {username || "User"}
                  </p>
                  <p className="truncate text-sm text-gray-500">
                    {email || ""}
                  </p>
                </div>

                <Link
                  href={`/profile`}
                  className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-50"
                  onClick={() => setDropdownOpen(false)}
                >
                  <User className="h-4 w-4" />
                  Your Profile
                </Link>

                <Link
                  href={`/${role}/settings`}
                  className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-50"
                  onClick={() => setDropdownOpen(false)}
                >
                  <Settings className="h-4 w-4" />
                  Settings
                </Link>

                <div className="mt-1 border-t border-gray-100 pt-1">
                  <LogoutButton />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;

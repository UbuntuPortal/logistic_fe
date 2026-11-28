"use client";

import React, { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Bell, Clock, Package, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useNotificationStore } from "@/stores/notificationStore";
import { useNotificationWebSocketContext } from "@/contexts/NotificationWebSocketProvider";
import { formatDistanceToNow } from "date-fns";
import type { NotificationData } from "@/lib/websocket/notificationWebSocket";

export const NotificationDropdown: React.FC = () => {
  const router = useRouter();
  const { notifications } = useNotificationStore();
  const { markAsRead, isConnected } = useNotificationWebSocketContext();

  // Computed values with useMemo for performance
  const { unreadCount, recentNotifications } = useMemo(() => {
    const sortedNotifications = [...notifications].sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    return {
      unreadCount: notifications.length,
      recentNotifications: sortedNotifications.slice(0, 10),
    };
  }, [notifications]);

  const handleNotificationClick = (notification: NotificationData) => {
    // Mark as read
    markAsRead(notification.id);

    // Navigate to requests page with notification ID
    router.push(`/ff/request/${notification.data.request_id}`);
  };

  const handleViewAll = () => {
    router.push("/ff/request");
  };

  const formatNotificationTime = (createdAt: string) => {
    try {
      return formatDistanceToNow(new Date(createdAt), { addSuffix: true });
    } catch {
      return "Recently";
    }
  };

  const getNotificationIcon = (serviceType: string) => {
    switch (serviceType) {
      case "sea_shipping":
        return <Package className="h-4 w-4 text-blue-600" />;
      case "air_shipping":
        return <MapPin className="h-4 w-4 text-purple-600" />;
      default:
        return <Package className="h-4 w-4 text-gray-600" />;
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="relative h-8 w-8 rounded-md p-0"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full p-0 text-xs font-medium"
            >
              {unreadCount > 9 ? "9+" : unreadCount}
            </Badge>
          )}
          <span className="sr-only">{unreadCount} unread notifications</span>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Notifications</span>
          {!isConnected && (
            <Badge variant="secondary" className="text-xs">
              Offline
            </Badge>
          )}
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        {recentNotifications.length === 0 ? (
          <div className="p-4 text-center text-sm text-muted-foreground">
            <Bell className="mx-auto h-8 w-8 text-muted-foreground/50" />
            <p className="mt-2">No notifications yet</p>
            <p className="text-xs">New requests will appear here</p>
          </div>
        ) : (
          <ScrollArea className="h-96">
            <div className="space-y-1">
              {recentNotifications.map(notification => (
                <DropdownMenuItem
                  key={notification.id}
                  className="cursor-pointer p-3 focus:bg-accent"
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div className="flex w-full gap-3">
                    {/* Icon */}
                    <div className="mt-1 flex-shrink-0">
                      {getNotificationIcon(notification.data.service_type)}
                    </div>

                    {/* Content */}
                    <div className="flex-1 space-y-1">
                      {/* Message */}
                      <p className="text-sm font-medium leading-none">
                        New{" "}
                        {(notification.data.service_type || "").replace(
                          "_",
                          " "
                        )}{" "}
                        request
                      </p>

                      {/* Details */}
                      <div className="space-y-1 text-xs text-muted-foreground">
                        <p>
                          <span className="font-medium">From:</span>{" "}
                          {notification.data.shipper}
                        </p>
                        <p>
                          <span className="font-medium">Route:</span>{" "}
                          {notification.data.origin_port} →{" "}
                          {notification.data.destination_port}
                        </p>
                        <p>
                          <span className="font-medium">Commodity:</span>{" "}
                          {notification.data.commodity}
                        </p>
                      </div>

                      {/* Time */}
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        <span>
                          {formatNotificationTime(notification.created_at)}
                        </span>
                      </div>
                    </div>

                    {/* Unread indicator */}
                    <div className="mt-1 flex-shrink-0">
                      <div className="h-2 w-2 rounded-full bg-blue-600"></div>
                    </div>
                  </div>
                </DropdownMenuItem>
              ))}
            </div>
          </ScrollArea>
        )}

        {recentNotifications.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <div className="p-2">
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={handleViewAll}
              >
                View All Requests
              </Button>
            </div>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

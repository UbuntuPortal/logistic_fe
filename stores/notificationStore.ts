import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { NotificationData } from "@/lib/websocket/notificationWebSocket";

interface NotificationState {
  // State
  notifications: NotificationData[];
  isLoading: boolean;
  error: string | null;

  // Actions
  setNotifications: (notifications: NotificationData[]) => void;
  addNotification: (notification: NotificationData) => void;
  markAsRead: (notificationId: string) => void;
  clearNotifications: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  // Selectors
  getUnreadCount: () => number;
  getNotificationById: (id: string) => NotificationData | undefined;
  getRecentNotifications: (limit?: number) => NotificationData[];
}

export const useNotificationStore = create<NotificationState>()(
  devtools(
    (set, get) => ({
      // Initial State
      notifications: [],
      isLoading: false,
      error: null,

      // Actions
      setNotifications: notifications =>
        set({ notifications, error: null }, false, "setNotifications"),

      addNotification: notification =>
        set(
          state => ({
            notifications: [notification, ...state.notifications],
            error: null,
          }),
          false,
          "addNotification"
        ),

      markAsRead: notificationId =>
        set(
          state => ({
            notifications: state.notifications.filter(
              notification => notification.id !== notificationId
            ),
          }),
          false,
          "markAsRead"
        ),

      clearNotifications: () =>
        set({ notifications: [], error: null }, false, "clearNotifications"),

      setLoading: isLoading => set({ isLoading }, false, "setLoading"),

      setError: error => set({ error }, false, "setError"),

      // Selectors
      getUnreadCount: () => get().notifications.length,

      getNotificationById: id =>
        get().notifications.find(notification => notification.id === id),

      getRecentNotifications: (limit = 10) =>
        get()
          .notifications.sort(
            (a, b) =>
              new Date(b.created_at).getTime() -
              new Date(a.created_at).getTime()
          )
          .slice(0, limit),
    }),
    {
      name: "notification-store",
    }
  )
);

import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { NotificationData } from "@/lib/websocket/notificationWebSocket";

interface NotificationState {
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
}

export const useNotificationStore = create<NotificationState>()(
  devtools(
    (set) => ({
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
    }),
    {
      name: "notification-store",
    }
  )
);

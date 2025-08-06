"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

// Define the tab values as constants for better maintainability
export const TABS = {
  OVERVIEW: "shipment-overview",
  VENDOR_PAYMENTS: "vendor-payments",
  INVOICE: "invoice",
  DOCUMENTS: "documents",
} as const;

export type TabValue = (typeof TABS)[keyof typeof TABS];

interface UIContextType {
  // Tab and navigation state
  activeTab: TabValue;
  setActiveTab: (tab: TabValue) => void;
  activeNavItem: string;
  setActiveNavItem: (item: string) => void;
  notificationsOpen: boolean;
  setNotificationsOpen: (open: boolean) => void;
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;

  // New modal states
  recordPaymentModalOpen: boolean;
  setRecordPaymentModalOpen: (open: boolean) => void;
  makePaymentModalOpen: boolean;
  setMakePaymentModalOpen: (open: boolean) => void;

  // Modal actions
  openRecordPaymentModal: () => void;
  closeRecordPaymentModal: () => void;
  openMakePaymentModal: () => void;
  closeMakePaymentModal: () => void;
}

const UIContext = createContext<UIContextType | undefined>(undefined);

export function UIProvider({ children }: { children: ReactNode }) {
  // Tab and navigation state
  const [activeTab, setActiveTab] = useState<TabValue>(TABS.VENDOR_PAYMENTS);
  const [activeNavItem, setActiveNavItem] = useState("Shipments");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // New modal state
  const [recordPaymentModalOpen, setRecordPaymentModalOpen] = useState(false);
  const [makePaymentModalOpen, setMakePaymentModalOpen] = useState(false);

  // Modal action handlers
  const openRecordPaymentModal = () => setRecordPaymentModalOpen(true);
  const closeRecordPaymentModal = () => setRecordPaymentModalOpen(false);
  const openMakePaymentModal = () => setMakePaymentModalOpen(true);
  const closeMakePaymentModal = () => setMakePaymentModalOpen(false);

  return (
    <UIContext.Provider
      value={{
        // Existing state and actions
        activeTab,
        setActiveTab,
        activeNavItem,
        setActiveNavItem,
        notificationsOpen,
        setNotificationsOpen,
        settingsOpen,
        setSettingsOpen,
        searchQuery,
        setSearchQuery,

        // New modal state and actions
        recordPaymentModalOpen,
        setRecordPaymentModalOpen,
        makePaymentModalOpen,
        setMakePaymentModalOpen,
        openRecordPaymentModal,
        closeRecordPaymentModal,
        openMakePaymentModal,
        closeMakePaymentModal,
      }}
    >
      {children}
    </UIContext.Provider>
  );
}

export function useUI() {
  const context = useContext(UIContext);
  if (context === undefined) {
    throw new Error("useUI must be used within a UIProvider");
  }
  return context;
}

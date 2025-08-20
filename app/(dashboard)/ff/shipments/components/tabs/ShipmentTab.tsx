"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CreditCard, FileText, FolderOpen, Package } from "lucide-react";

// Lazy load tab components for better performance
import { lazy, Suspense } from "react";
import { TABS, TabValue, useUI } from "../../context/UIContext";
import { useShipment } from "@/app/(dashboard)/ff/shipments/context/ShipmentContext";

const OverviewTab = lazy(() => import("../tabs/OverviewTab"));
const PaymentsTab = lazy(() => import("../tabs/PaymentsTab"));
const InvoiceTab = lazy(() => import("../tabs/InvoiceTab"));
const DocumentsTab = lazy(() => import("../tabs/DocumentsTab"));

// Loading component for tab content
const TabLoading = () => (
  <div className="flex h-32 items-center justify-center">
    <div className="text-center">
      <div className="mx-auto mb-2 h-6 w-6 animate-spin rounded-full border-2 border-[#8bc5e3] border-t-transparent" />
      <p className="text-sm text-[#969ba0]">Loading...</p>
    </div>
  </div>
);

export default function ShipmentTab() {
  const { activeTab, setActiveTab } = useUI();
  const {
    currentShipment,
    currentShipmentLoading,
    timelineData,
    handleRecordPayment,
    handleMakePayment,
    handleViewQuoteDetails,
  } = useShipment();

  const handleTabChange = (value: TabValue) => {
    setActiveTab(value);
  };

  // Show loading state while fetching shipment data
  if (currentShipmentLoading) {
    return (
      <div className="w-full p-6">
        <div className="mb-8 h-12 animate-pulse rounded-lg bg-[#8BC5E326]" />
        <div className="space-y-4">
          <div className="h-32 animate-pulse rounded-lg bg-[#f3f4f6]" />
          <div className="h-32 animate-pulse rounded-lg bg-[#f3f4f6]" />
        </div>
      </div>
    );
  }

  // Don't render tabs if no shipment data
  if (!currentShipment) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center text-[#969ba0]">
          <Package className="mx-auto mb-2 h-8 w-8" />
          <p>No shipment data available</p>
        </div>
      </div>
    );
  }

  // Tab configuration with icons, descriptions, and lazy-loaded content
  const tabConfig = [
    {
      value: TABS.OVERVIEW,
      label: "Overview",
      icon: Package,
      description: "Shipment summary and logistics timeline",
      content: <OverviewTab shipment={currentShipment} />,
    },
    {
      value: TABS.VENDOR_PAYMENTS,
      label: "Payments",
      icon: CreditCard,
      description: "Vendor payments and transaction history",
      content: <PaymentsTab />,
    },
    {
      value: TABS.INVOICE,
      label: "Invoice",
      icon: FileText,
      description: "Billing information and payment processing",
      content: (
        <InvoiceTab
          shipment={currentShipment}
          timelineData={timelineData}
          onRecordPayment={handleRecordPayment}
          onMakePayment={handleMakePayment}
          onViewQuoteDetails={handleViewQuoteDetails}
        />
      ),
    },
    {
      value: TABS.DOCUMENTS,
      label: "Documents",
      icon: FolderOpen,
      description: "Shipment documentation and file management",
      content: <DocumentsTab shipment={currentShipment} />,
    },
  ];

  return (
    <div className="w-full p-6">
      <Tabs
        value={activeTab}
        onValueChange={value => handleTabChange(value as TabValue)}
        className="w-full"
      >
        {/* Enhanced Tab List with Icons and Hover Effects */}
        <TabsList className="mb-8 h-auto w-full justify-start rounded-none border-b border-[#e1e5ea] bg-white p-0 shadow-sm">
          {tabConfig.map(tab => {
            const IconComponent = tab.icon;
            const isActive = activeTab === tab.value;

            return (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className={`group relative flex items-center gap-3 rounded-none bg-transparent px-8 py-5 text-[#969ba0] transition-all duration-200 hover:bg-[#8BC5E326]/30 hover:text-[#464255] data-[state=active]:bg-transparent data-[state=active]:text-[#1e1e1e] data-[state=active]:shadow-none ${isActive ? "border-b-2 border-[#1e1e1e]" : ""} `}
              >
                <IconComponent
                  className={`h-5 w-5 transition-transform duration-200 ${isActive ? "scale-110" : "group-hover:scale-105"}`}
                />
                <div className="text-left">
                  <div className="font-semibold">{tab.label}</div>
                  <div className="text-xs text-[#969ba0] transition-colors group-hover:text-[#464255]">
                    {tab.description}
                  </div>
                </div>

                {/* Active indicator */}
                {isActive && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1e1e1e]" />
                )}
              </TabsTrigger>
            );
          })}
        </TabsList>

        {/* Tab Content with Suspense for Lazy Loading */}
        {tabConfig.map(tab => (
          <TabsContent
            key={tab.value}
            value={tab.value}
            className="mt-0 focus-visible:outline-none"
          >
            <Suspense fallback={<TabLoading />}>
              <div className="duration-300 animate-in fade-in-0 slide-in-from-bottom-1">
                {tab.content}
              </div>
            </Suspense>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

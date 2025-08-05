"use client";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useUI } from "../context/UIContext";
import ShipmentOverview from "../components/Shipment-Overview";
import VendorPayments from "../components/Vendors-Payment";
import InvoiceTab from "./Invoice-tab";
import DocumentsTab from "../components/Document";

export default function ShipmentTabs() {
  const { activeTab, setActiveTab } = useUI();

  const handleTabChange = (value: string) => {
    setActiveTab(value);
  };

  return (
    <Tabs
      defaultValue="vendor-payments"
      value={activeTab}
      onValueChange={handleTabChange}
      className="w-full p-6"
    >
      <TabsList className="mb-6 w-full justify-start bg-transparent">
        <TabsTrigger
          value="shipment-overview"
          className="rounded-none bg-transparent px-6 py-3 data-[state=active]:border-b-2 data-[state=active]:border-[#000] data-[state=active]:text-[#000] data-[state=active]:shadow-none"
        >
          Shipment Overview
        </TabsTrigger>
        <TabsTrigger
          value="vendor-payments"
          className="rounded-none bg-transparent px-6 py-3 data-[state=active]:border-b-2 data-[state=active]:border-[#000] data-[state=active]:text-[#000] data-[state=active]:shadow-none"
        >
          Vendor Payments
        </TabsTrigger>
        <TabsTrigger
          value="invoice"
          className="rounded-none bg-transparent px-6 py-3 data-[state=active]:border-b-2 data-[state=active]:border-[#000] data-[state=active]:text-[#000] data-[state=active]:shadow-none"
        >
          Invoice
        </TabsTrigger>
        <TabsTrigger
          value="documents"
          className="rounded-none bg-transparent px-6 py-3 data-[state=active]:border-b-2 data-[state=active]:border-[#000] data-[state=active]:text-[#000] data-[state=active]:shadow-none"
        >
          Documents
        </TabsTrigger>
      </TabsList>

      <TabsContent value="shipment-overview" className="mt-0">
        <ShipmentOverview />
      </TabsContent>

      <TabsContent value="vendor-payments" className="mt-0">
        <VendorPayments />
      </TabsContent>

      <TabsContent value="invoice" className="mt-0">
        <InvoiceTab />
      </TabsContent>

      <TabsContent value="documents" className="mt-0">
        <DocumentsTab />
      </TabsContent>
    </Tabs>
  );
}

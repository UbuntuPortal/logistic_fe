"use client";

import ShipmentTabs from "./ShipmentTabs";
import ShipmentHeader from "@/app/(dashboard)/ff/shipments/components/layout/ShipmentHeader";

export default function ShipmentContent() {
  return (
    <>
      <ShipmentHeader />
      <ShipmentTabs />
    </>
  );
}

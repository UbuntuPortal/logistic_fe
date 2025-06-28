/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import Request from "@/components/ff/request-component";

export interface RequestData {
  id: number;
  dateSent: string;
  originPort: string;
  destinationPort: string;
  requester: string;
  commodity: string;
  shipmentType: string;
  mode: string;
  status?: "pending" | "approved" | "rejected" | "in-progress";
  priority?: "low" | "medium" | "high";
  value?: string;
}

const sampleRequests: RequestData[] = [
  {
    id: 1,
    dateSent: "2024-01-15",
    originPort: "Port of Los Angeles, CA",
    destinationPort: "Port of Shanghai, China",
    requester: "Global Trade Corp",
    commodity: "Electronics & Components",
    shipmentType: "FCL",
    mode: "Ocean Freight",
    status: "pending",
    priority: "high",
    value: "$125,000",
  },
  {
    id: 2,
    dateSent: "2024-01-14",
    originPort: "Port of Hamburg, Germany",
    destinationPort: "Port of Lagos, Nigeria",
    requester: "African Imports Ltd",
    commodity: "Machinery & Equipment",
    shipmentType: "LCL",
    mode: "Ocean Freight",
    status: "approved",
    priority: "medium",
    value: "$89,500",
  },
  {
    id: 3,
    dateSent: "2024-01-13",
    originPort: "JFK Airport, NY",
    destinationPort: "Heathrow Airport, UK",
    requester: "Express Logistics",
    commodity: "Pharmaceuticals",
    shipmentType: "Air Cargo",
    mode: "Air Freight",
    status: "in-progress",
    priority: "high",
    value: "$45,200",
  },
  {
    id: 4,
    dateSent: "2024-01-12",
    originPort: "Port of Rotterdam, Netherlands",
    destinationPort: "Port of Mumbai, India",
    requester: "Spice Trading Co",
    commodity: "Food & Beverages",
    shipmentType: "FCL",
    mode: "Ocean Freight",
    status: "rejected",
    priority: "low",
    value: "$32,800",
  },
];

function FFRequest() {
  return (
    <main className="flex-1 overflow-y-auto">
      <Request
        requests={sampleRequests}
        onViewRequest={(id) => console.log("View request:", id)}
        onEditRequest={(id) => console.log("Edit request:", id)}
        onDeleteRequest={(id) => console.log("Delete request:", id)}
      />
    </main>
  );
}

export default FFRequest;

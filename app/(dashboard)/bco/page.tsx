"use client";
import Dashboard, {
  type DashboardMetrics,
  type OperationLocation,
} from "@/components/Dashboard/dashboardView";
import { useShipments } from "@/app/(dashboard)/ff/shipments/services/shipmentApi";

const sampleLocations: OperationLocation[] = [
  { lat: 39.8283, lng: -98.5795, name: "United States", country: "US" },
  { lat: 35.8617, lng: 104.1954, name: "China", country: "CN" },
  { lat: 20.5937, lng: 78.9629, name: "India", country: "IN" },
  { lat: -14.235, lng: -51.9253, name: "Brazil", country: "BR" },
  { lat: -30.5595, lng: 22.9375, name: "South Africa", country: "ZA" },
  { lat: 9.082, lng: 8.6753, name: "Nigeria", country: "NG" },
  { lat: 7.9465, lng: -1.0232, name: "Ghana", country: "GH" },
];

// const sampleOrderRequests: OrderRequest[] = [
//   {
//     id: "ORDER001",
//     location: "41 Sector 15, Casablanca",
//     subLocation: "Industrial Zone, Morocco",
//     date: "17 Jan 2024 16:45",
//     status: "In Transit",
//     priority: "high",
//   },
//   {
//     id: "ORDER002",
//     location: "Lagos Port Complex",
//     subLocation: "Apapa, Lagos State",
//     date: "17 Jan 2024 14:30",
//     status: "Processing",
//     priority: "medium",
//   },
//   {
//     id: "ORDER003",
//     location: "Tema Industrial Area",
//     subLocation: "Greater Accra, Ghana",
//     date: "16 Jan 2024 09:15",
//     status: "Delivered",
//     priority: "low",
//   },
//   {
//     id: "ORDER004",
//     location: "Cape Town Warehouse",
//     subLocation: "Western Cape, SA",
//     date: "15 Jan 2024 11:20",
//     status: "Pending",
//     priority: "high",
//   },
// ];

export default function DashboardPage() {
  const { data: shipments = [] } = useShipments();

  // Derived from the shipment feed wherever the API can support it. The
  // shipment resource carries no money, so the amount cards stay empty rather
  // than showing invented figures.
  const activeCount = shipments.filter(
    s => s.status === "In Transit" || s.status === "Pending"
  ).length;
  const deliveredCount = shipments.filter(s => s.status === "Delivered").length;

  const metrics: DashboardMetrics = {
    totalShipments: { value: shipments.length },
    totalHubs: {
      value: new Set(shipments.map(s => s.destination_port).filter(Boolean))
        .size,
    },
    totalAmount: { value: "—" },
    totalSent: {
      value: "—",
      subtitle: `${activeCount} active · ${deliveredCount} delivered`,
    },
  };

  const handleViewOrderDetails = (orderId: string) => {
    console.log("Viewing details for order:", orderId);
    // Implement your navigation logic here
  };

  const handleSeeAllOrders = () => {
    console.log("Navigating to all orders");
    // Implement your navigation logic here
  };

  return (
    <Dashboard
      metrics={metrics}
      operationLocations={sampleLocations}
      // orderRequests={sampleOrderRequests}
      onViewOrderDetails={handleViewOrderDetails}
      onSeeAllOrders={handleSeeAllOrders}
    />
  );
}

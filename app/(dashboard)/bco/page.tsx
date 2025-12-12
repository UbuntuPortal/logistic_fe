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
  const { data: shipments = [], isLoading, error } = useShipments();

  // Sample data - replace with your actual data
  const sampleMetrics: DashboardMetrics = {
    totalShipments: {
      value: shipments.length,
      trend: { value: "+12% from last month", isPositive: true },
    },
    totalHubs: {
      value: 0,
      trend: { value: "+5% from last month", isPositive: true },
    },
    totalAmount: {
      value: "$0",
      subtitle: "vs $200k Goal",
      trend: { value: "+8.2% from last month", isPositive: true },
    },
    totalReceived: {
      value: "$0",
      subtitle: "$30k Pending",
      trend: { value: "+15% from last month", isPositive: true },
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
      metrics={sampleMetrics}
      operationLocations={sampleLocations}
      // orderRequests={sampleOrderRequests}
      onViewOrderDetails={handleViewOrderDetails}
      onSeeAllOrders={handleSeeAllOrders}
    />
  );
}

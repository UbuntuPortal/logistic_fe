"use client";
import {
  type DashboardMetrics,
  // type OperationLocation,
} from "@/components/Dashboard/dashboardView";
// import { OrderRequest } from "@/components/Dashboard/order-request";
import { useRouter } from "next/navigation";
import { MetricCard } from "@/components/Dashboard/metric-card";
import { Card } from "@/components/ui/card";
import {
  Package,
  Building2,
  DollarSign,
  Wallet,
  MapPin,
  Loader2,
} from "lucide-react";
import { lazy, Suspense } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useShipments } from "@/app/(dashboard)/ff/shipments/services/shipmentApi";
// import { Button } from "@/components/ui/button";

const GoogleMap = lazy(() => import("@/components/Dashboard/google-map"));
const OrderRequestCard = lazy(
  () => import("@/components/Dashboard/order-request")
);

// const sampleLocations: OperationLocation[] = [
//   { lat: 39.8283, lng: -98.5795, name: "United States", country: "US" },
//   { lat: 35.8617, lng: 104.1954, name: "China", country: "CN" },
//   { lat: 20.5937, lng: 78.9629, name: "India", country: "IN" },
//   { lat: -14.235, lng: -51.9253, name: "Brazil", country: "BR" },
//   { lat: -30.5595, lng: 22.9375, name: "South Africa", country: "ZA" },
//   { lat: 9.082, lng: 8.6753, name: "Nigeria", country: "NG" },
//   { lat: 7.9465, lng: -1.0232, name: "Ghana", country: "GH" },
// ];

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

/**
 * Calculate trend comparing current month to last month
 */
// function calculateTrend(
//   shipments: Shipment[],
//   metric: "count" | "weight" | "completed" = "count"
// ): TrendResult {
//   const now = new Date();
//   const currentMonth = now.getMonth();
//   const currentYear = now.getFullYear();

//   // Get last month's date
//   const lastMonthDate = new Date(currentYear, currentMonth - 1);
//   const lastMonth = lastMonthDate.getMonth();
//   const lastMonthYear = lastMonthDate.getFullYear();

//   // Filter shipments by month
//   const currentMonthShipments = shipments.filter(s => {
//     const date = new Date(s.shipment_start_date);
//     return (
//       date.getMonth() === currentMonth && date.getFullYear() === currentYear
//     );
//   });

//   const lastMonthShipments = shipments.filter(s => {
//     const date = new Date(s.shipment_start_date);
//     return (
//       date.getMonth() === lastMonth && date.getFullYear() === lastMonthYear
//     );
//   });

//   // Calculate values based on metric
//   let currentValue = 0;
//   let lastValue = 0;

//   switch (metric) {
//     case "count":
//       currentValue = currentMonthShipments.length;
//       lastValue = lastMonthShipments.length;
//       break;

//     case "weight":
//       currentValue = currentMonthShipments.reduce(
//         (sum, s) => sum + parseFloat(s.total_cargo_weight || "0"),
//         0
//       );
//       lastValue = lastMonthShipments.reduce(
//         (sum, s) => sum + parseFloat(s.total_cargo_weight || "0"),
//         0
//       );
//       break;

//     case "completed":
//       currentValue = currentMonthShipments.filter(
//         s => s.status === "Completed" || s.status === "Delivered"
//       ).length;
//       lastValue = lastMonthShipments.filter(
//         s => s.status === "Completed" || s.status === "Delivered"
//       ).length;
//       break;
//   }

//   // Calculate percentage change
//   let percentageChange = 0;
//   if (lastValue > 0) {
//     percentageChange = ((currentValue - lastValue) / lastValue) * 100;
//   } else if (currentValue > 0) {
//     percentageChange = 100;
//   }

//   // Format the result
//   const isPositive = percentageChange >= 0;
//   const sign = isPositive ? "+" : "";
//   const roundedChange = Math.abs(Math.round(percentageChange));

//   return {
//     value: `${sign}${roundedChange}% from last month`,
//     isPositive,
//   };
// }

const Loading = () => {
  return (
    <div className="flex min-h-[400px] items-center justify-center">
      <div className="text-center">
        <Loader2 className="mx-auto mb-4 h-8 w-8 animate-spin text-primary" />
        <p className="text-gray-600">Loading dashboard information...</p>
      </div>
    </div>
  );
};

function DashboardPageContent() {
  const router = useRouter();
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

  const handleViewOrderDetails = (notificationId: string) => {
    console.log("Viewing details for notification:", notificationId);
    router.push(`/ff/request/${notificationId}`);
  };

  const handleSeeAllOrders = () => {
    console.log("Navigating to all requests");
    router.push("/ff/request");
  };

  if (isLoading) return <Loading />;

  return (
    <div className="mx-auto max-w-7xl p-6">
      {/* <Button
        onClick={async () => {
          await fetch(`${process.env.NEXT_PUBLIC_REQUEST_BACKEND_API_URL}/api/requests/`, {
            headers: {
              Authorization: `Bearer ${session?.user.accessToken}`
            }
          })
            .then(res => res.json())
            .then(data => console.log(`Request Notifications: ${data} `));
        }}
      >
        click me
      </Button> */}
      <div className="mb-8">
        <h1 className="mb-2 text-2xl font-bold text-gray-900">
          Dashboard Overview
        </h1>
        <p className="text-gray-600">
          Monitor your logistics operations and performance metrics
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          Could not load your shipments: {error.message}. Showing empty metrics
          &mdash; check that the shipments service is reachable.
        </div>
      )}

      <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Shipments"
          value={sampleMetrics.totalShipments?.value ?? 0}
          icon={Package}
          trend={sampleMetrics.totalShipments?.trend}
          variant="primary"
        />
        <MetricCard
          title="Total Hubs"
          value={sampleMetrics.totalHubs.value}
          icon={Building2}
          trend={sampleMetrics.totalHubs.trend}
        />
        <MetricCard
          title="Total Amount"
          value={sampleMetrics.totalAmount.value}
          subtitle={sampleMetrics.totalAmount.subtitle}
          icon={DollarSign}
          trend={sampleMetrics.totalAmount.trend}
        />
        <MetricCard
          title="Amount Received"
          value={sampleMetrics.totalReceived?.value ?? "0"}
          subtitle={sampleMetrics.totalReceived?.subtitle}
          icon={Wallet}
          trend={sampleMetrics.totalReceived?.trend}
          variant="success"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Operations Map */}
          <Card className="p-6">
            <div className="mb-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">
                  Countries of Operations
                </h2>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-gray-500" />
                  {/* <span className="text-2xl font-bold text-blue-600">
                    {sampleLocations.length} 
                  </span> */}
                  <span className="text-sm text-gray-500">All countries</span>
                </div>
              </div>
              <p className="mt-1 text-sm text-gray-600">
                Global presence and operational coverage
              </p>
            </div>

            <GoogleMap
              className="h-[400px] w-full rounded-lg"
              center="20,0"
              zoom={2}
            />
          </Card>
        </div>

        {/* Real-time Order Requests Sidebar */}

        <ScrollArea className="h-[526px] lg:col-span-1">
          <OrderRequestCard
            onViewDetails={handleViewOrderDetails}
            onSeeAll={handleSeeAllOrders}
            className=""
            maxItems={5}
          />
        </ScrollArea>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<Loading />}>
      <DashboardPageContent />
    </Suspense>
  );
}

"use client";
import Dashboard, {
  type DashboardMetrics,
  type OperationLocation,
} from "@/components/Dashboard/dashboardView";
import { OrderRequest } from "@/components/Dashboard/order-request";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { redirect } from "next/navigation";
import { Loader2 } from "lucide-react";

const sampleLocations: OperationLocation[] = [
  { lat: 39.8283, lng: -98.5795, name: "United States", country: "US" },
  { lat: 35.8617, lng: 104.1954, name: "China", country: "CN" },
  { lat: 20.5937, lng: 78.9629, name: "India", country: "IN" },
  { lat: -14.235, lng: -51.9253, name: "Brazil", country: "BR" },
  { lat: -30.5595, lng: 22.9375, name: "South Africa", country: "ZA" },
  { lat: 9.082, lng: 8.6753, name: "Nigeria", country: "NG" },
  { lat: 7.9465, lng: -1.0232, name: "Ghana", country: "GH" },
];

const sampleOrderRequests: OrderRequest[] = [
  {
    id: "ORDER001",
    location: "41 Sector 15, Casablanca",
    subLocation: "Industrial Zone, Morocco",
    date: "17 Jan 2024 16:45",
    status: "In Transit",
    priority: "high",
  },
  {
    id: "ORDER002",
    location: "Lagos Port Complex",
    subLocation: "Apapa, Lagos State",
    date: "17 Jan 2024 14:30",
    status: "Processing",
    priority: "medium",
  },
  {
    id: "ORDER003",
    location: "Tema Industrial Area",
    subLocation: "Greater Accra, Ghana",
    date: "16 Jan 2024 09:15",
    status: "Delivered",
    priority: "low",
  },
  {
    id: "ORDER004",
    location: "Cape Town Warehouse",
    subLocation: "Western Cape, SA",
    date: "15 Jan 2024 11:20",
    status: "Pending",
    priority: "high",
  },
];

interface Shipment {
  id: string;
  shipment_start_date: string;
  status: string;
  total_cargo_weight?: string;
  // ... other fields
}

interface TrendResult {
  value: string;
  isPositive: boolean;
}

/**
 * Calculate trend comparing current month to last month
 */
function calculateTrend(
  shipments: Shipment[],
  metric: "count" | "weight" | "completed" = "count"
): TrendResult {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  // Get last month's date
  const lastMonthDate = new Date(currentYear, currentMonth - 1);
  const lastMonth = lastMonthDate.getMonth();
  const lastMonthYear = lastMonthDate.getFullYear();

  // Filter shipments by month
  const currentMonthShipments = shipments.filter(s => {
    const date = new Date(s.shipment_start_date);
    return (
      date.getMonth() === currentMonth && date.getFullYear() === currentYear
    );
  });

  const lastMonthShipments = shipments.filter(s => {
    const date = new Date(s.shipment_start_date);
    return (
      date.getMonth() === lastMonth && date.getFullYear() === lastMonthYear
    );
  });

  // Calculate values based on metric
  let currentValue = 0;
  let lastValue = 0;

  switch (metric) {
    case "count":
      currentValue = currentMonthShipments.length;
      lastValue = lastMonthShipments.length;
      break;

    case "weight":
      currentValue = currentMonthShipments.reduce(
        (sum, s) => sum + parseFloat(s.total_cargo_weight || "0"),
        0
      );
      lastValue = lastMonthShipments.reduce(
        (sum, s) => sum + parseFloat(s.total_cargo_weight || "0"),
        0
      );
      break;

    case "completed":
      currentValue = currentMonthShipments.filter(
        s => s.status === "Completed" || s.status === "Delivered"
      ).length;
      lastValue = lastMonthShipments.filter(
        s => s.status === "Completed" || s.status === "Delivered"
      ).length;
      break;
  }

  // Calculate percentage change
  let percentageChange = 0;
  if (lastValue > 0) {
    percentageChange = ((currentValue - lastValue) / lastValue) * 100;
  } else if (currentValue > 0) {
    percentageChange = 100;
  }

  // Format the result
  const isPositive = percentageChange >= 0;
  const sign = isPositive ? "+" : "";
  const roundedChange = Math.abs(Math.round(percentageChange));

  return {
    value: `${sign}${roundedChange}% from last month`,
    isPositive,
  };
}

export default function DashboardPage() {
  const { status } = useSession({
    required: true,
    onUnauthenticated() {
      redirect("/login");
    },
  });
  const { data: session } = useSession();
  const { toast: useToastHook } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    totalShipments: {
      value: 0,
      trend: { value: "+0% from last month", isPositive: true },
    },
    totalHubs: {
      value: 0,
      trend: { value: "+0% from last month", isPositive: true },
    },
    totalAmount: {
      value: "$0",
      subtitle: "vs $200k Goal",
      trend: { value: "+0% from last month", isPositive: true },
    },
    totalReceived: {
      value: "$0",
      subtitle: "$30k Pending",
      trend: { value: "+0% from last month", isPositive: true },
    },
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!session?.user?.accessToken) return;

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_LOGISTICS_BACKEND_API_URL}/api/shipments/shipments/`,
          {
            headers: {
              Authorization: `Bearer ${session.user.accessToken}`,
            },
          }
        );

        if (!response.ok) {
          if (response.status === 401) {
            toast.error("Session expired. Please login again.");
            redirect("/login");
            return;
          }

          const errorData = await response.json().catch(() => ({}));
          throw new Error(
            errorData.message ||
              errorData.detail ||
              "Failed to fetch shipment information"
          );
        }

        const shipmentData: Shipment[] = await response.json();
        setShipments(shipmentData);

        // Calculate metrics with trends
        const shipmentTrend = calculateTrend(shipmentData, "count");
        const completedTrend = calculateTrend(shipmentData, "completed");

        // Get current month shipments count
        const now = new Date();
        const currentMonthShipments = shipmentData.filter(s => {
          const date = new Date(s.shipment_start_date);
          return (
            date.getMonth() === now.getMonth() &&
            date.getFullYear() === now.getFullYear()
          );
        });

        setMetrics({
          totalShipments: {
            value: shipmentData.length,
            trend: shipmentTrend,
          },
          totalHubs: {
            value: 0, // You'll need to calculate this based on your data
            trend: { value: "+0% from last month", isPositive: true },
          },
          totalAmount: {
            value: "$0", // Calculate from your shipment data if available
            subtitle: "vs $200k Goal",
            trend: { value: "+0% from last month", isPositive: true },
          },
          totalReceived: {
            value: "$0", // Calculate from your shipment data if available
            subtitle: "$30k Pending",
            trend: completedTrend,
          },
        });
      } catch (error) {
        console.error("Fetch dashboard data error:", error);
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to fetch dashboard data"
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, [session, useToastHook]);

  const handleViewOrderDetails = (orderId: string) => {
    console.log("Viewing details for order:", orderId);
    // Implement your navigation logic here
  };

  const handleSeeAllOrders = () => {
    console.log("Navigating to all orders");
    // Implement your navigation logic here
  };

  if (status === "loading" || isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto mb-4 h-8 w-8 animate-spin text-primary" />
          <p className="text-gray-600">Loading dashboard information...</p>
        </div>
      </div>
    );
  }

  return (
    <Dashboard
      metrics={metrics}
      operationLocations={sampleLocations}
      orderRequests={sampleOrderRequests}
      onViewOrderDetails={handleViewOrderDetails}
      onSeeAllOrders={handleSeeAllOrders}
    />
  );
}

"use client";
import { Card } from "@/components/ui/card";
import {
  Package,
  Building2,
  DollarSign,
  Wallet,
  MapPin,
  Loader2,
} from "lucide-react";
import { MetricCard } from "./metric-card";
import { useRouter } from "next/navigation";
import { ScrollArea } from "../ui/scroll-area";
import { lazy, Suspense } from "react";
import { useSession } from "next-auth/react";
const GoogleMap = lazy(() => import("@/components/Dashboard/google-map"));
const OrderRequestCard = lazy(
  () => import("@/components/Dashboard/order-request")
);

export interface DashboardMetrics {
  totalShipments?: {
    value: number;
    trend?: { value: string; isPositive: boolean };
  };
  totalHubs: {
    value: number;
    trend?: { value: string; isPositive: boolean };
  };
  totalAmount: {
    value: string;
    subtitle?: string;
    trend?: { value: string; isPositive: boolean };
  };
  totalSent?: {
    value: string;
    subtitle?: string;
    trend?: { value: string; isPositive: boolean };
  };
  totalReceived?: {
    value: string;
    subtitle?: string;
    trend?: { value: string; isPositive: boolean };
  };
}

export interface OperationLocation {
  lat: number;
  lng: number;
  name: string;
  country: string;
}

interface DashboardProps {
  metrics: DashboardMetrics;
  operationLocations: OperationLocation[];
  // orderRequests: OrderRequest[];
  onViewOrderDetails?: (orderId: string) => void;
  onSeeAllOrders?: () => void;
  className?: string;
}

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

const DashboardContent = ({
  metrics,
  // operationLocations,
  // onViewOrderDetails,
  // onSeeAllOrders,
  className,
}: DashboardProps) => {
  const router = useRouter();
  const { data: session } = useSession();
  const role = session?.user.role;
  const pathType =
    role === "beneficial_cargo_owner"
      ? "bco"
      : role === "freight_forwarder"
        ? "ff"
        : "lsp";

  const handleViewOrderDetails = (notificationId: string) => {
    console.log("Viewing details for notification:", notificationId);
    router.push(`/${pathType}/requests/${notificationId}`);
  };

  const handleSeeAllOrders = () => {
    console.log("Navigating to all requests");
    router.push(`/${pathType}/requests`);
  };
  return (
    <div className={`mx-auto max-w-7xl p-6 ${className}`}>
      <div className="mb-8">
        <h1 className="mb-2 text-2xl font-bold text-gray-900">
          Dashboard Overview
        </h1>
        <p className="text-gray-600">
          Monitor your logistics operations and performance metrics
        </p>
      </div>

      <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {metrics.totalShipments && (
          <MetricCard
            title="Total Shipments"
            value={metrics.totalShipments.value}
            icon={Package}
            trend={metrics.totalShipments.trend}
            variant="primary"
          />
        )}
        <MetricCard
          title="Total Hubs"
          value={metrics.totalHubs.value}
          icon={Building2}
          trend={metrics.totalHubs.trend}
        />
        <MetricCard
          title="Total Amount"
          value={metrics.totalAmount.value}
          subtitle={metrics.totalAmount.subtitle}
          icon={DollarSign}
          trend={metrics.totalAmount.trend}
        />
        <MetricCard
          title="Amount Sent"
          value={metrics.totalSent?.value ?? "0"}
          subtitle={metrics.totalSent?.subtitle}
          icon={Wallet}
          trend={metrics.totalSent?.trend}
          variant="success"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Operations Map */}
          <Card className="flex h-full flex-col p-6">
            <div className="mb-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">
                  Countries of Operations
                </h2>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-gray-500" />
                  {/* <span className="text-2xl font-bold text-blue-600">
                    {operationLocations.length}
                  </span> */}
                  <span className="text-sm text-gray-500">All countries</span>
                </div>
              </div>
              <p className="mt-1 text-sm text-gray-600">
                Global presence and operational coverage
              </p>
            </div>

            <div className="flex-1">
              <GoogleMap
                className="h-full w-full rounded-lg"
                center="20,0"
                zoom={2}
              />
            </div>
          </Card>
        </div>

        {/* Sidebar */}
        <ScrollArea className="h-[526px] lg:col-span-1">
          <OrderRequestCard
            onViewDetails={handleViewOrderDetails}
            onSeeAll={handleSeeAllOrders}
            className="flex-shrink"
            maxItems={5}
          />
        </ScrollArea>
      </div>
    </div>
  );
};

export default function Dashboard({
  metrics,
  operationLocations,
  // onViewOrderDetails,
  // onSeeAllOrders,
  className,
}: DashboardProps) {
  return (
    <Suspense fallback={<Loading />}>
      <DashboardContent
        metrics={metrics}
        operationLocations={operationLocations}
        className={className}
      />
    </Suspense>
  );
}

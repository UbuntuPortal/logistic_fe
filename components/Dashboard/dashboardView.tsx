"use client";
import { Card } from "@/components/ui/card";
import { Package, Building2, DollarSign, Wallet, MapPin } from "lucide-react";
import { MetricCard } from "./metric-card";
import { GoogleMap } from "./google-map";
import { OrderRequestCard, type OrderRequest } from "./order-request";

export interface DashboardMetrics {
  totalShipments: {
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
  totalReceived: {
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
  orderRequests: OrderRequest[];
  onViewOrderDetails?: (orderId: string) => void;
  onSeeAllOrders?: () => void;
  className?: string;
}

export default function Dashboard({
  metrics,
  operationLocations,
  orderRequests,
  onViewOrderDetails,
  onSeeAllOrders,
  className,
}: DashboardProps) {
  return (
    <div className={`p-6 max-w-7xl mx-auto ${className}`}>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Dashboard Overview
        </h1>
        <p className="text-gray-600">
          Monitor your logistics operations and performance metrics
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-10">
        <MetricCard
          title="Total Shipments"
          value={metrics.totalShipments.value}
          icon={Package}
          trend={metrics.totalShipments.trend}
          variant="primary"
        />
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
          title="Amount Received"
          value={metrics.totalReceived.value}
          subtitle={metrics.totalReceived.subtitle}
          icon={Wallet}
          trend={metrics.totalReceived.trend}
          variant="success"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {/* Operations Map */}
          <Card className="p-6">
            <div className="mb-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">
                  Countries of Operations
                </h2>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-gray-500" />
                  <span className="text-2xl font-bold text-blue-600">
                    {operationLocations.length}
                  </span>
                  <span className="text-sm text-gray-500">countries</span>
                </div>
              </div>
              <p className="text-sm text-gray-600 mt-1">
                Global presence and operational coverage
              </p>
            </div>

            <GoogleMap
              className="w-full h-[400px] rounded-lg"
              center="20,0"
              zoom={2}
            />
          </Card>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <OrderRequestCard
            orders={orderRequests}
            onViewDetails={onViewOrderDetails}
            onSeeAll={onSeeAllOrders}
            className="sticky top-6"
          />
        </div>
      </div>
    </div>
  );
}

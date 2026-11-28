"use client";
import { Card } from "@/components/ui/card";
import { MapPin, Clock, Eye } from "lucide-react";
import { cn } from "@/lib/utils";

export interface OrderRequest {
  id: string;
  location: string;
  subLocation: string;
  date: string;
  status: string;
  priority?: "low" | "medium" | "high";
  avatar?: string;
}

interface OrderRequestCardProps {
  orders: OrderRequest[];
  onViewDetails?: (orderId: string) => void;
  onSeeAll?: () => void;
  className?: string;
}

const priorityStyles = {
  low: "bg-green-50 border-green-200",
  medium: "bg-yellow-50 border-yellow-200",
  high: "bg-red-50 border-red-200",
};

export function OrderRequestCard({
  orders,
  onViewDetails,
  onSeeAll,
  className,
}: OrderRequestCardProps) {
  return (
    <Card className={cn("p-6", className)}>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Order Requests</h2>
        {onSeeAll && (
          <button
            onClick={onSeeAll}
            className="text-sm font-medium text-blue-600 transition-colors hover:text-blue-700"
          >
            See All
          </button>
        )}
      </div>

      <div className="space-y-4">
        {orders.map(order => (
          <div
            key={order.id}
            className={cn(
              "rounded-lg border p-4 transition-all duration-200 hover:shadow-sm",
              priorityStyles[order.priority || "medium"]
            )}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-white p-2 shadow-sm">
                  <MapPin className="h-4 w-4 text-gray-600" />
                </div>
                <div className="flex-1">
                  <div className="mb-1 font-medium text-gray-900">
                    {order.location}
                  </div>
                  <div className="mb-2 text-sm text-gray-600">
                    {order.subLocation}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Clock className="h-3 w-3" />
                    {order.date}
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-end gap-2">
                <span className="rounded-full bg-white px-2 py-1 text-xs font-medium text-gray-700 shadow-sm">
                  {order.status}
                </span>
                {onViewDetails && (
                  <button
                    onClick={() => onViewDetails(order.id)}
                    className="flex items-center gap-1 text-xs font-medium text-blue-600 transition-colors hover:text-blue-700"
                  >
                    <Eye className="h-3 w-3" />
                    View Details
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {orders.length === 0 && (
        <div className="py-8 text-center text-gray-500">
          <MapPin className="mx-auto mb-2 h-8 w-8 text-gray-300" />
          <p className="text-sm">No order requests found</p>
        </div>
      )}
    </Card>
  );
}

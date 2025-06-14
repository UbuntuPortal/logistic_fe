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
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-gray-900">Order Requests</h2>
        {onSeeAll && (
          <button
            onClick={onSeeAll}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
          >
            See All
          </button>
        )}
      </div>

      <div className="space-y-4">
        {orders.map((order) => (
          <div
            key={order.id}
            className={cn(
              "p-4 rounded-lg border transition-all duration-200 hover:shadow-sm",
              priorityStyles[order.priority || "medium"]
            )}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-white rounded-lg shadow-sm">
                  <MapPin className="w-4 h-4 text-gray-600" />
                </div>
                <div className="flex-1">
                  <div className="font-medium text-gray-900 mb-1">
                    {order.location}
                  </div>
                  <div className="text-sm text-gray-600 mb-2">
                    {order.subLocation}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Clock className="w-3 h-3" />
                    {order.date}
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-end gap-2">
                <span className="px-2 py-1 bg-white rounded-full text-xs font-medium text-gray-700 shadow-sm">
                  {order.status}
                </span>
                {onViewDetails && (
                  <button
                    onClick={() => onViewDetails(order.id)}
                    className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium transition-colors"
                  >
                    <Eye className="w-3 h-3" />
                    View Details
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {orders.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <MapPin className="w-8 h-8 mx-auto mb-2 text-gray-300" />
          <p className="text-sm">No order requests found</p>
        </div>
      )}
    </Card>
  );
}

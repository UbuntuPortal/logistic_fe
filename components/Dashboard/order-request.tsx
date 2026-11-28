"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { MapPin, Clock, Eye, Package, Anchor } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { useRecentRequests } from "@/hooks/useRequests";
import { formatDistanceToNow } from "date-fns";
import type { RequestData } from "@/hooks/useRequests";
import { RequestDetailsModal } from "@/components/notifications/RequestDetailsModal";
import { useSession } from "next-auth/react";

interface NotificationOrderRequestsProps {
  onViewDetails: (requestId: string) => void;
  onSeeAll: () => void;
  className?: string;
  maxItems?: number;
}

// Priority mapping based on service type and urgency
const getRequestPriority = (
  serviceType: string,
  shipmentMode: string
): "low" | "medium" | "high" => {
  if (serviceType === "air_shipping" || shipmentMode === "air freight")
    return "high";
  if (serviceType === "sea_shipping" || shipmentMode.includes("sea freight"))
    return "medium";
  return "low";
};

// Get appropriate icon for service type
const getServiceIcon = (serviceType: string) => {
  switch (serviceType) {
    case "sea_shipping":
      return <Anchor className="h-4 w-4 text-blue-600" />;
    case "air_shipping":
      return <Package className="h-4 w-4 text-purple-600" />;
    case "truck_shipping":
      return <MapPin className="h-4 w-4 text-green-600" />;
    default:
      return <Package className="h-4 w-4 text-gray-600" />;
  }
};

const statusStyles = {
  pending: "bg-yellow-100 text-yellow-700 border-yellow-200",
  accepted: "bg-green-100 text-green-700 border-green-200",
  rejected: "bg-red-100 text-red-700 border-red-200",
  workflow: "bg-blue-100 text-blue-700 border-blue-200",
};

const priorityStyles = {
  low: "bg-green-50 border-green-200",
  medium: "bg-yellow-50 border-yellow-200",
  high: "bg-red-50 border-red-200",
};

export default function OrderRequestCard({
  onViewDetails,
  onSeeAll,
  className,
  maxItems = 5,
}: NotificationOrderRequestsProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const [selectedRequest, setSelectedRequest] = useState<RequestData | null>(
    null
  );
  const [modalOpen, setModalOpen] = React.useState(false);

  const role = session?.user.role;
  const pathType =
    role === "beneficial_cargo_owner"
      ? "bco"
      : role === "freight_forwarder"
        ? "ff"
        : "lsp";

  // console.log("pathType", role, "PathType: ", pathType);
  // Use React Query to fetch requests from API
  const { data: requests = [], isLoading, error } = useRecentRequests(maxItems);

  const handleQuickView = (request: RequestData, event: React.MouseEvent) => {
    event.stopPropagation();
    event.preventDefault();

    // Always show modal for quick view, regardless of context
    setSelectedRequest(request);
    setModalOpen(true);
  };

  const handleViewFullDetails = (requestId: string) => {
    setModalOpen(false);
    router.push(`/${pathType}/requests/${requestId}`);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedRequest(null);
  };

  const handleSeeAll = () => {
    if (onSeeAll) {
      onSeeAll();
    } else {
      router.push(`/${pathType}/requests`);
    }
  };

  const formatRequestTime = (createdAt: string) => {
    try {
      return formatDistanceToNow(new Date(createdAt), { addSuffix: true });
    } catch {
      return "Recently";
    }
  };

  const formatCurrency = (value: string) => {
    try {
      const numValue = parseFloat(value);
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(numValue);
    } catch {
      return value;
    }
  };

  return (
    <Card className={cn("p-6", className)}>
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold text-gray-900">
            Order Requests
          </h2>
          {isLoading && (
            <Badge variant="secondary" className="text-xs">
              Loading...
            </Badge>
          )}
          {error && (
            <Badge variant="destructive" className="text-xs">
              Error
            </Badge>
          )}
        </div>
        <button
          onClick={handleSeeAll}
          className="text-sm font-medium text-blue-600 transition-colors hover:text-blue-700"
        >
          See All
        </button>
      </div>

      <div className="space-y-4">
        {!error &&
          requests.map(request => {
            const priority = getRequestPriority(
              request.service_type,
              request.shipment_mode
            );

            return (
              <div
                key={request.id}
                className={cn(
                  "cursor-pointer rounded-lg border p-4 transition-all duration-200 hover:shadow-sm",
                  priorityStyles[priority]
                )}
                onClick={() => onViewDetails(request.id)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-white p-2 shadow-sm">
                      {getServiceIcon(request.service_type)}
                    </div>
                    <div className="flex-1">
                      {/* Main location/route */}
                      <div className="mb-1 font-medium text-gray-900">
                        {request.origin_port} → {request.destination_port}
                      </div>

                      {/* Shipper and commodity */}
                      <div className="mb-2 space-y-1">
                        <div className="text-sm text-gray-600">
                          <span className="font-medium">From:</span>{" "}
                          {request.shipper}
                        </div>
                        <div className="text-sm text-gray-600">
                          <span className="font-medium">Commodity:</span>{" "}
                          {request.commodity_name}
                        </div>
                        {request.cargo_value && (
                          <div className="text-sm text-gray-600">
                            <span className="font-medium">Value:</span>{" "}
                            {formatCurrency(request.cargo_value)}
                          </div>
                        )}
                      </div>

                      {/* Timestamp */}
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Clock className="h-3 w-3" />
                        {formatRequestTime(request.created_at)}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    {/* Service type badge */}
                    <span className="line-clamp-1 rounded-full bg-white px-2 py-1 text-xs font-medium text-primary shadow-sm">
                      {request.service_type.replace("_", " ").toUpperCase()}
                    </span>

                    {/* Shipment mode */}
                    <Badge variant="outline" className="text-xs">
                      {request.shipment_mode}
                    </Badge>

                    {/* Quick view and navigate buttons */}
                    <div className="flex flex-col gap-1">
                      <button
                        onClick={e => handleQuickView(request, e)}
                        className="flex items-center gap-1 text-xs font-medium text-blue-600 transition-colors hover:text-blue-700"
                      >
                        <Eye className="h-3 w-3" />
                        View Details
                      </button>

                      {/* Status badge */}
                      <Badge
                        variant={
                          request.status === "accepted"
                            ? "default"
                            : request.status === "rejected"
                              ? "destructive"
                              : "secondary"
                        }
                        className={`text-xs ${statusStyles[request.status]} mx-auto w-fit rounded-full`}
                      >
                        {request.status}
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* Additional status indicator at bottom */}
                {/* <div className="mt-2 flex justify-between items-center">
                <div className="text-xs text-gray-500">
                  Request ID: {request.id.substring(0, 8)}...
                </div>
                <div className="h-2 w-2 rounded-full bg-primary"></div>
              </div> */}
              </div>
            );
          })}
      </div>

      {/* Empty state */}
      {!isLoading && !error && requests.length === 0 && (
        <div className="py-8 text-center text-gray-500">
          <Package className="mx-auto mb-2 h-8 w-8 text-gray-300" />
          <p className="text-sm">No order requests found</p>
          <p className="mt-1 text-xs text-gray-400">
            {error
              ? "Failed to load requests"
              : "New requests will appear here"}
          </p>
        </div>
      )}

      {/* Loading state */}
      {isLoading && (
        <div className="py-8 text-center text-gray-500">
          <div className="mx-auto mb-2 h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600"></div>
          <p className="text-sm">Loading requests...</p>
        </div>
      )}

      {/* Error state */}
      {error && !isLoading && (
        <div className="py-8 text-center text-red-500">
          <Package className="mx-auto mb-2 h-8 w-8 text-red-300" />
          <p className="text-sm">Failed to load requests</p>
          <p className="mt-1 text-xs text-red-400">
            Please try refreshing the page
          </p>
        </div>
      )}

      {/* Request Details Modal */}
      <RequestDetailsModal
        request={selectedRequest}
        isOpen={modalOpen}
        onClose={handleCloseModal}
        onViewFullDetails={handleViewFullDetails}
      />
    </Card>
  );
}

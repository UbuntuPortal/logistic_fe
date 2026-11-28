"use client";

import React from "react";
import { formatDistanceToNow } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  MapPin,
  Package,
  DollarSign,
  Ship,
  Truck,
  Building,
  User,
  FileText,
  Anchor,
  Clock,
  ExternalLink,
} from "lucide-react";
import type { RequestData } from "@/hooks/useRequests";

interface RequestDetailsModalProps {
  request: RequestData | null;
  isOpen: boolean;
  onClose: () => void;
  onViewFullDetails?: (requestId: string) => void;
}

export function RequestDetailsModal({
  request,
  isOpen,
  onClose,
  onViewFullDetails,
}: RequestDetailsModalProps) {
  if (!request) return null;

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

  const formatWeight = (weight: number | string) => {
    try {
      const numWeight =
        typeof weight === "number" ? weight : parseFloat(weight);
      return `${numWeight} kg`;
    } catch {
      return String(weight);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "N/A";

    try {
      const date = new Date(dateString);
      // Check if date is valid
      if (isNaN(date.getTime())) {
        return dateString;
      }

      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateString;
    }
  };

  const getServiceIcon = (serviceType: string) => {
    switch (serviceType) {
      case "sea_shipping":
        return <Anchor className="h-4 w-4 text-blue-600" />;
      case "air_shipping":
        return <Package className="h-4 w-4 text-purple-600" />;
      case "truck_shipping":
        return <Truck className="h-4 w-4 text-green-600" />;
      default:
        return <Package className="h-4 w-4 text-gray-600" />;
    }
  };

  const getPriorityVariant = (shipmentMode: string, serviceType: string) => {
    if (serviceType === "air_shipping" || shipmentMode === "air freight")
      return "destructive";
    if (serviceType === "sea_shipping" || shipmentMode.includes("sea freight"))
      return "secondary";
    return "outline";
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            {getServiceIcon(request.service_type)}
            Request Details
          </DialogTitle>
          <DialogDescription>
            {request.created_at
              ? (() => {
                  try {
                    const date = new Date(request.created_at);
                    if (isNaN(date.getTime())) {
                      return `Request ID: ${request.id}`;
                    }
                    return `Submitted ${formatDistanceToNow(date, { addSuffix: true })}`;
                  } catch {
                    return `Request ID: ${request.id}`;
                  }
                })()
              : `Request ID: ${request.id}`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Route and Service Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <MapPin className="h-5 w-5" />
                Route & Service
              </CardTitle>
            </CardHeader>
            <CardContent className="-mt-2 space-y-4">
              <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-600">
                    Origin
                  </label>
                  <p className="text-lg font-semibold">{request.origin_port}</p>
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-600">
                    Destination
                  </label>
                  <p className="text-lg font-semibold">
                    {request.destination_port}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge
                  variant={getPriorityVariant(
                    request.shipment_mode,
                    request.service_type
                  )}
                >
                  {request.service_type.replace("_", " ").toUpperCase()}
                </Badge>
                <Badge variant="outline">{request.shipment_mode}</Badge>
                <Badge variant="outline">{request.shipment_type}</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Parties Information */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="h-4 w-4" />
                  Shipper
                </CardTitle>
              </CardHeader>
              <CardContent className="-mt-2">
                <p className="font-medium">{request.shipper}</p>
                <p className="mt-1 text-sm text-gray-600">
                  BCO Type:{" "}
                  <span className="capitalize">{request.bco_type}</span>
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Consignee
                </CardTitle>
              </CardHeader>
              <CardContent className="-mt-2">
                <p className="font-medium">{request.consignee}</p>
              </CardContent>
            </Card>
          </div>

          {/* Cargo Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-4 w-4" />
                Cargo Information
              </CardTitle>
            </CardHeader>
            <CardContent className="-mt-2">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-600">
                    Commodity
                  </label>
                  <p className="font-semibold">{request.commodity_name}</p>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-600">
                    Package Type
                  </label>
                  <p className="font-medium">{request.package_type}</p>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-600">
                    Net Weight
                  </label>
                  <p className="font-medium">
                    {formatWeight(request.package_weight_net)}
                  </p>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-600">
                    Gross Weight
                  </label>
                  <p className="font-medium">
                    {formatWeight(request.package_weight_gross)}
                  </p>
                </div>
              </div>

              {request.cargo_value && (
                <div className="mt-4 rounded-lg border border-green-200 bg-green-50 p-3">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-green-600" />
                    <span className="text-sm font-medium text-green-800">
                      Cargo Value
                    </span>
                  </div>
                  <p className="mt-1 text-lg font-bold text-green-900">
                    {formatCurrency(request.cargo_value)}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Shipment Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Ship className="h-4 w-4" />
                Shipment Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-gray-600">
                      BL Number
                    </label>
                    <p className="font-medium">{request.bl_number}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">
                      Vessel Name
                    </label>
                    <p className="font-medium">{request.vessel_name}</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-gray-600">
                      Shipping Line
                    </label>
                    <p className="font-medium">{request.shipping_line}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">
                      Container Numbers
                    </label>
                    <p className="font-medium">{request.container_numbers}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Documents */}
          {(request.credential_invoice ||
            request.packing_list ||
            request.bill_of_landing) && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Documents
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {request.credential_invoice && (
                    <Badge variant="secondary">
                      Commercial Invoice Available
                    </Badge>
                  )}
                  {request.packing_list && (
                    <Badge variant="secondary">Packing List Available</Badge>
                  )}
                  {request.bill_of_landing && (
                    <Badge variant="secondary">Bill of Lading Available</Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Timeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {request.shipment_date && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Shipment Date</span>
                    <span className="font-medium">
                      {formatDate(request.shipment_date)}
                    </span>
                  </div>
                )}
                {request.created_at && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">
                      Request Created
                    </span>
                    <span className="font-medium">
                      {formatDate(request.created_at)}
                    </span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 border-t pt-4">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {onViewFullDetails && (
            <Button
              onClick={() => onViewFullDetails(request.id)}
              className="flex items-center gap-2"
            >
              <ExternalLink className="h-4 w-4" />
              View Full Details
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

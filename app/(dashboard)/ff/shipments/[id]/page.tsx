"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  CheckCircle,
  Copy,
  Edit,
  ExternalLink,
  MapPin,
  Package,
  Ship,
  User,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";

import { useShipment } from "../context/ShipmentContext";

interface ShipmentViewPageProps {
  params: {
    id: string;
  };
}

export default function ShipmentViewPage({ params }: ShipmentViewPageProps) {
  const router = useRouter();
  const {
    currentShipment,
    currentShipmentLoading,
    currentShipmentError,
    fetchShipmentById,
    clearCurrentShipment,
  } = useShipment();

  useEffect(() => {
    fetchShipmentById(params.id);
    return () => clearCurrentShipment();
  }, [params.id, fetchShipmentById, clearCurrentShipment]);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Delivered":
        return "border-green-200 bg-green-50 text-green-700";
      case "In Transit":
        return "border-yellow-200 bg-yellow-50 text-yellow-700";
      case "Pending":
        return "border-blue-200 bg-blue-50 text-blue-700";
      case "Cancelled":
        return "border-red-200 bg-red-50 text-red-700";
      default:
        return "border-gray-200 bg-gray-50 text-gray-700";
    }
  };

  // Loading state
  if (currentShipmentLoading) {
    return (
      <div className="container mx-auto max-w-6xl px-4 py-6">
        <div className="flex min-h-[400px] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
            <p className="text-gray-600">Loading shipment details...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (currentShipmentError || !currentShipment) {
    return (
      <div className="container mx-auto max-w-6xl px-4 py-6">
        <div className="flex min-h-[400px] items-center justify-center">
          <div className="text-center">
            <p className="mb-4 text-red-600">
              {currentShipmentError || "Shipment not found"}
            </p>
            <Button onClick={() => router.back()}>Go Back</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-6xl px-4 py-6">
      {/* Header with Actions */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.back()}
            className="flex items-center space-x-2"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-[#1e1e1e]">
              Shipment Details
            </h1>
            <p className="text-[#969ba0]">
              Complete shipment information and tracking
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            onClick={() => router.push(`/ff/shipments/${params.id}/edit`)}
            className="border-[#e1e5ea] text-[#464255] hover:bg-[#8BC5E326]"
          >
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </Button>
          <Button
            onClick={() => router.push(`/ff/shipments`)}
            className="bg-[#1e1e1e] text-white hover:bg-[#333]"
          >
            <ExternalLink className="mr-2 h-4 w-4" />
            All Shipments
          </Button>
        </div>
      </div>

      {/* Status Overview Card */}
      <Card className="mb-6 border-[#e1e5ea]">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div>
                <div className="mb-2 flex items-center space-x-2">
                  <span className="text-sm text-[#969ba0]">Tracking ID:</span>
                  <span className="font-mono font-medium text-[#1e1e1e]">
                    {currentShipment.tracking_id}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      copyToClipboard(
                        currentShipment.tracking_id,
                        "Tracking ID"
                      )
                    }
                    className="h-6 w-6 p-0 text-[#969ba0] hover:text-[#464255]"
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-[#969ba0]">Shipment ID:</span>
                  <span className="font-mono text-sm text-[#464255]">
                    {currentShipment.id}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      copyToClipboard(currentShipment.id, "Shipment ID")
                    }
                    className="h-6 w-6 p-0 text-[#969ba0] hover:text-[#464255]"
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>
            <div className="text-right">
              <Badge className={getStatusColor(currentShipment.status)}>
                {currentShipment.status}
              </Badge>
              <div className="mt-2 text-sm text-[#969ba0]">
                ETA:{" "}
                {new Date(
                  currentShipment.estimated_delivery
                ).toLocaleDateString()}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Route Information */}
        <Card className="border-[#e1e5ea]">
          <CardHeader className="bg-[#8BC5E326]">
            <CardTitle className="flex items-center space-x-2 text-[#464255]">
              <MapPin className="h-5 w-5" />
              <span>Route Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-6">
            <div>
              <Label className="text-sm font-medium text-[#969ba0]">
                Origin Port
              </Label>
              <p className="mt-1 text-lg font-semibold text-[#1e1e1e]">
                {currentShipment.origin_port}
              </p>
            </div>
            <Separator className="bg-[#e1e5ea]" />
            <div>
              <Label className="text-sm font-medium text-[#969ba0]">
                Destination Port
              </Label>
              <p className="mt-1 text-lg font-semibold text-[#1e1e1e]">
                {currentShipment.destination_port}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Party Information */}
        <Card className="border-[#e1e5ea]">
          <CardHeader className="bg-[#8BC5E326]">
            <CardTitle className="flex items-center space-x-2 text-[#464255]">
              <User className="h-5 w-5" />
              <span>Party Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-6">
            <div>
              <Label className="text-sm font-medium text-[#969ba0]">
                Shipper
              </Label>
              <p className="mt-1 font-semibold text-[#1e1e1e]">
                {currentShipment.shipper}
              </p>
            </div>
            <Separator className="bg-[#e1e5ea]" />
            <div>
              <Label className="text-sm font-medium text-[#969ba0]">
                Consignee Number
              </Label>
              <p className="mt-1 font-semibold text-[#1e1e1e]">
                {currentShipment.consignee_number}
              </p>
            </div>
            <Separator className="bg-[#e1e5ea]" />
            <div>
              <Label className="text-sm font-medium text-[#969ba0]">
                BCO Name
              </Label>
              <p className="mt-1 font-semibold text-[#1e1e1e]">
                {currentShipment.bco_name}
              </p>
            </div>
            <Separator className="bg-[#e1e5ea]" />
            <div>
              <Label className="text-sm font-medium text-[#969ba0]">
                BCO Email
              </Label>
              <p className="mt-1 font-semibold text-[#1e1e1e]">
                {currentShipment.bco_email}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Cargo Information */}
        <Card className="border-[#e1e5ea]">
          <CardHeader className="bg-[#8BC5E326]">
            <CardTitle className="flex items-center space-x-2 text-[#464255]">
              <Package className="h-5 w-5" />
              <span>Cargo Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-6">
            <div>
              <Label className="text-sm font-medium text-[#969ba0]">
                Commodity
              </Label>
              <p className="mt-1 font-semibold text-[#1e1e1e]">
                {currentShipment.commodity_name}
              </p>
            </div>
            <Separator className="bg-[#e1e5ea]" />
            <div>
              <Label className="text-sm font-medium text-[#969ba0]">
                Description
              </Label>
              <p className="mt-1 font-semibold text-[#1e1e1e]">
                {currentShipment.cargo_description}
              </p>
            </div>
            <Separator className="bg-[#e1e5ea]" />
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium text-[#969ba0]">
                  Quantity
                </Label>
                <p className="mt-1 font-semibold text-[#1e1e1e]">
                  {currentShipment.cargo_quantity} units
                </p>
              </div>
              <div>
                <Label className="text-sm font-medium text-[#969ba0]">
                  Weight
                </Label>
                <p className="mt-1 font-semibold text-[#1e1e1e]">
                  {currentShipment.total_cargo_weight}{" "}
                  {currentShipment.cargo_weight_measurement || "kg"}
                </p>
              </div>
            </div>
            {currentShipment.packaging && (
              <>
                <Separator className="bg-[#e1e5ea]" />
                <div>
                  <Label className="text-sm font-medium text-[#969ba0]">
                    Packaging
                  </Label>
                  <p className="mt-1 font-semibold text-[#1e1e1e]">
                    {currentShipment.packaging}
                  </p>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Shipment Details */}
        <Card className="border-[#e1e5ea]">
          <CardHeader className="bg-[#8BC5E326]">
            <CardTitle className="flex items-center space-x-2 text-[#464255]">
              <Ship className="h-5 w-5" />
              <span>Shipment Details</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium text-[#969ba0]">
                  Type
                </Label>
                <p className="mt-1 font-semibold text-[#1e1e1e]">
                  {currentShipment.shipment_type}
                </p>
              </div>
              <div>
                <Label className="text-sm font-medium text-[#969ba0]">
                  Mode
                </Label>
                <p className="mt-1 font-semibold text-[#1e1e1e]">
                  {currentShipment.shipment_mode}
                </p>
              </div>
            </div>
            <Separator className="bg-[#e1e5ea]" />
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium text-[#969ba0]">
                  BL Number
                </Label>
                <p className="mt-1 font-semibold text-[#1e1e1e]">
                  {currentShipment.bl_number}
                </p>
              </div>
              <div>
                <Label className="text-sm font-medium text-[#969ba0]">
                  Container Number
                </Label>
                <p className="mt-1 font-semibold text-[#1e1e1e]">
                  {currentShipment.container_number}
                </p>
              </div>
            </div>
            {(currentShipment.shipping_line || currentShipment.vessel_name) && (
              <>
                <Separator className="bg-[#e1e5ea]" />
                <div className="grid grid-cols-2 gap-4">
                  {currentShipment.shipping_line && (
                    <div>
                      <Label className="text-sm font-medium text-[#969ba0]">
                        Shipping Line
                      </Label>
                      <p className="mt-1 font-semibold text-[#1e1e1e]">
                        {currentShipment.shipping_line}
                      </p>
                    </div>
                  )}
                  {currentShipment.vessel_name && (
                    <div>
                      <Label className="text-sm font-medium text-[#969ba0]">
                        Vessel Name
                      </Label>
                      <p className="mt-1 font-semibold text-[#1e1e1e]">
                        {currentShipment.vessel_name}
                      </p>
                    </div>
                  )}
                </div>
              </>
            )}
            {currentShipment.insurance && (
              <>
                <Separator className="bg-[#e1e5ea]" />
                <div className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <Label className="text-sm font-medium text-green-600">
                    Insurance Covered
                  </Label>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Schedule Information - Full Width */}
      <Card className="mt-6 border-[#e1e5ea]">
        <CardHeader className="bg-[#8BC5E326]">
          <CardTitle className="flex items-center space-x-2 text-[#464255]">
            <Calendar className="h-5 w-5" />
            <span>Schedule Information</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <Label className="text-sm font-medium text-[#969ba0]">
                Start Date
              </Label>
              <p className="mt-1 font-semibold text-[#1e1e1e]">
                {new Date(
                  currentShipment.shipment_start_date
                ).toLocaleDateString()}
              </p>
              <p className="text-sm text-[#969ba0]">
                {currentShipment.shipment_start_time}
              </p>
            </div>
            <div>
              <Label className="text-sm font-medium text-[#969ba0]">
                Estimated Delivery
              </Label>
              <p className="mt-1 font-semibold text-[#1e1e1e]">
                {new Date(
                  currentShipment.estimated_delivery
                ).toLocaleDateString()}
              </p>
              <p className="text-sm text-[#969ba0]">
                {currentShipment.estimated_delivery_time}
              </p>
            </div>
            {currentShipment.timezone && (
              <div>
                <Label className="text-sm font-medium text-[#969ba0]">
                  Timezone
                </Label>
                <p className="mt-1 font-semibold text-[#1e1e1e]">
                  {currentShipment.timezone}
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

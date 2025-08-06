"use client";

import { useEffect, useState } from "react";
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
import {
  shipmentApi,
  ShipmentResponse,
} from "@/app/(dashboard)/ff/shipments/services/shipmentApi";

interface ShipmentViewPageProps {
  params: {
    id: string;
  };
}

export default function ShipmentViewPage({ params }: ShipmentViewPageProps) {
  const router = useRouter();
  const [shipment, setShipment] = useState<ShipmentResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchShipment = async () => {
      try {
        setIsLoading(true);
        const response = await shipmentApi.getShipment(params.id);
        setShipment(response);
      } catch (err: any) {
        console.error("Error fetching shipment:", err);
        setError(err.response?.data?.message || "Failed to load shipment");
      } finally {
        setIsLoading(false);
      }
    };

    fetchShipment();
  }, [params.id]);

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

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-6xl px-4 py-6">
        <div className="flex min-h-[400px] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <p className="text-gray-600">Loading shipment details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !shipment) {
    return (
      <div className="container mx-auto max-w-6xl px-4 py-6">
        <div className="flex min-h-[400px] items-center justify-center">
          <div className="text-center">
            <p className="mb-4 text-red-600">{error || "Shipment not found"}</p>
            <Button onClick={() => router.back()}>Go Back</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-6xl px-4 py-6">
      {/* Header */}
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
            <h1 className="text-2xl font-bold">Shipment Details</h1>
            <p className="text-gray-600">View complete shipment information</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            onClick={() => router.push(`/ff/shipments/${params.id}/edit`)}
          >
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </Button>
          <Button onClick={() => router.push(`/ff/shipments/${params.id}`)}>
            <ExternalLink className="mr-2 h-4 w-4" />
            Track Shipment
          </Button>
        </div>
      </div>

      {/* Status Overview */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div>
                <div className="mb-2 flex items-center space-x-2">
                  <span className="text-sm text-gray-500">Tracking ID:</span>
                  <span className="font-mono font-medium">
                    {shipment.tracking_id}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      copyToClipboard(shipment.tracking_id, "Tracking ID")
                    }
                    className="h-6 w-6 p-0"
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-500">Shipment ID:</span>
                  <span className="font-mono text-sm">{shipment.id}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(shipment.id, "Shipment ID")}
                    className="h-6 w-6 p-0"
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>
            <div className="text-right">
              <Badge className={getStatusColor(shipment.status)}>
                {shipment.status}
              </Badge>
              <div className="mt-2 text-sm text-gray-500">
                {new Date(shipment.estimated_delivery).toLocaleDateString()}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Route Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MapPin className="h-5 w-5" />
              <span>Route Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-sm font-medium text-gray-500">
                Origin Port
              </Label>
              <p className="font-medium">{shipment.origin_port}</p>
            </div>
            <Separator />
            <div>
              <Label className="text-sm font-medium text-gray-500">
                Destination Port
              </Label>
              <p className="font-medium">{shipment.destination_port}</p>
            </div>
          </CardContent>
        </Card>

        {/* Party Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <User className="h-5 w-5" />
              <span>Party Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-sm font-medium text-gray-500">
                Shipper
              </Label>
              <p className="font-medium">{shipment.shipper}</p>
            </div>
            <Separator />
            <div>
              <Label className="text-sm font-medium text-gray-500">
                Consignee Number
              </Label>
              <p className="font-medium">{shipment.consignee_number}</p>
            </div>
            <Separator />
            <div>
              <Label className="text-sm font-medium text-gray-500">
                BCO Name
              </Label>
              <p className="font-medium">{shipment.bco_name}</p>
            </div>
            <Separator />
            <div>
              <Label className="text-sm font-medium text-gray-500">
                BCO Email
              </Label>
              <p className="font-medium">{shipment.bco_email}</p>
            </div>
          </CardContent>
        </Card>

        {/* Cargo Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Package className="h-5 w-5" />
              <span>Cargo Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-sm font-medium text-gray-500">
                Commodity
              </Label>
              <p className="font-medium">{shipment.commodity_name}</p>
            </div>
            <Separator />
            <div>
              <Label className="text-sm font-medium text-gray-500">
                Description
              </Label>
              <p className="font-medium">{shipment.cargo_description}</p>
            </div>
            <Separator />
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium text-gray-500">
                  Quantity
                </Label>
                <p className="font-medium">{shipment.cargo_quantity} units</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">
                  Weight
                </Label>
                <p className="font-medium">
                  {shipment.total_cargo_weight}{" "}
                  {shipment.cargo_weight_measurement || "kg"}
                </p>
              </div>
            </div>
            {shipment.packaging && (
              <>
                <Separator />
                <div>
                  <Label className="text-sm font-medium text-gray-500">
                    Packaging
                  </Label>
                  <p className="font-medium">{shipment.packaging}</p>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Shipment Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Ship className="h-5 w-5" />
              <span>Shipment Details</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium text-gray-500">
                  Type
                </Label>
                <p className="font-medium">{shipment.shipment_type}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">
                  Mode
                </Label>
                <p className="font-medium">{shipment.shipment_mode}</p>
              </div>
            </div>
            <Separator />
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium text-gray-500">
                  BL Number
                </Label>
                <p className="font-medium">{shipment.bl_number}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">
                  Container Number
                </Label>
                <p className="font-medium">{shipment.container_number}</p>
              </div>
            </div>
            {(shipment.shipping_line || shipment.vessel_name) && (
              <>
                <Separator />
                <div className="grid grid-cols-2 gap-4">
                  {shipment.shipping_line && (
                    <div>
                      <Label className="text-sm font-medium text-gray-500">
                        Shipping Line
                      </Label>
                      <p className="font-medium">{shipment.shipping_line}</p>
                    </div>
                  )}
                  {shipment.vessel_name && (
                    <div>
                      <Label className="text-sm font-medium text-gray-500">
                        Vessel Name
                      </Label>
                      <p className="font-medium">{shipment.vessel_name}</p>
                    </div>
                  )}
                </div>
              </>
            )}
            {shipment.insurance && (
              <>
                <Separator />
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

        {/* Schedule Information */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="h-5 w-5" />
              <span>Schedule Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
              <div>
                <Label className="text-sm font-medium text-gray-500">
                  Start Date
                </Label>
                <p className="font-medium">
                  {new Date(shipment.shipment_start_date).toLocaleDateString()}
                </p>
                <p className="text-sm text-gray-500">
                  {shipment.shipment_start_time}
                </p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">
                  Estimated Delivery
                </Label>
                <p className="font-medium">
                  {new Date(shipment.estimated_delivery).toLocaleDateString()}
                </p>
                <p className="text-sm text-gray-500">
                  {shipment.estimated_delivery_time}
                </p>
              </div>
              {shipment.timezone && (
                <div>
                  <Label className="text-sm font-medium text-gray-500">
                    Timezone
                  </Label>
                  <p className="font-medium">{shipment.timezone}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

"use client";

import { useEffect } from "react";
import { MapPin } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type RequestInfo = {
  origin_port: string;
  destination_port: string;
  shipper: string;
  consignee_number: string;
  shipment_type: "Import" | "Export" | "";
  shipment_mode:
    | "Air Freight"
    | "Land Freight"
    | "Sea Freight SSL"
    | "Sea Freight LCL"
    | "Sea Freight FCL"
    | "";
};

interface RequestInfoStepProps {
  data: RequestInfo;
  onDataChange: (data: RequestInfo) => void;
  onValidationChange: (isValid: boolean) => void;
}

export default function RequestInfoStep({
  data,
  onDataChange,
  onValidationChange,
}: RequestInfoStepProps) {
  useEffect(() => {
    const isValid =
      data.origin_port.trim() !== "" &&
      data.destination_port.trim() !== "" &&
      data.shipper.trim() !== "" &&
      data.consignee_number.trim() !== "" &&
      data.shipment_type !== "" &&
      data.shipment_mode !== "";

    onValidationChange(isValid);
  }, [data, onValidationChange]);

  const updateField = (field: keyof RequestInfo, value: string) => {
    onDataChange({ ...data, [field]: value });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-2 text-primary">
        <MapPin className="h-5 w-5" />
        <h3 className="text-lg font-semibold">Route & Basic Information</h3>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="origin_port">Origin Port *</Label>
          <Input
            id="origin_port"
            placeholder="e.g., Shanghai Port"
            value={data.origin_port}
            onChange={e => updateField("origin_port", e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="destination_port">Destination Port *</Label>
          <Input
            id="destination_port"
            placeholder="e.g., Los Angeles Port"
            value={data.destination_port}
            onChange={e => updateField("destination_port", e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="shipper">Shipper *</Label>
          <Input
            id="shipper"
            placeholder="Shipper company name"
            value={data.shipper}
            onChange={e => updateField("shipper", e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="consignee_number">Consignee Number *</Label>
          <Input
            id="consignee_number"
            placeholder="Consignee reference number"
            value={data.consignee_number}
            onChange={e => updateField("consignee_number", e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="shipment_type">Shipment Type *</Label>
          <Select
            value={data.shipment_type}
            onValueChange={value => updateField("shipment_type", value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select shipment type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Import">Import</SelectItem>
              <SelectItem value="Export">Export</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="shipment_mode">Shipment Mode *</Label>
          <Select
            value={data.shipment_mode}
            onValueChange={value => updateField("shipment_mode", value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select shipment mode" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Air Freight">Air Freight</SelectItem>
              <SelectItem value="Land Freight">Land Freight</SelectItem>
              <SelectItem value="Sea Freight SSL">Sea Freight SSL</SelectItem>
              <SelectItem value="Sea Freight LCL">Sea Freight LCL</SelectItem>
              <SelectItem value="Sea Freight FCL">Sea Freight FCL</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}

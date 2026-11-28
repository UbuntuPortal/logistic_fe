"use client";

import { useEffect } from "react";
import { Ship } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export type ShippingInfo = {
  bl_number: string;
  container_number: string;
  shipping_line: string;
  vessel_name: string;
};

interface ShippingInfoStepProps {
  data: ShippingInfo;
  onDataChange: (data: ShippingInfo) => void;
  onValidationChange: (isValid: boolean) => void;
}

export default function ShippingInfoStep({
  data,
  onDataChange,
  onValidationChange,
}: ShippingInfoStepProps) {
  useEffect(() => {
    const isValid =
      data.bl_number.trim() !== "" && data.container_number.trim() !== "";

    onValidationChange(isValid);
  }, [data, onValidationChange]);

  const updateField = (field: keyof ShippingInfo, value: string) => {
    onDataChange({ ...data, [field]: value });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-2 text-primary">
        <Ship className="h-5 w-5" />
        <h3 className="text-lg font-semibold">Shipping Details</h3>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="bl_number">BL Number *</Label>
          <Input
            id="bl_number"
            placeholder="Bill of Lading number"
            value={data.bl_number}
            onChange={e => updateField("bl_number", e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="container_number">Container Number *</Label>
          <Input
            id="container_number"
            placeholder="Container reference number"
            value={data.container_number}
            onChange={e => updateField("container_number", e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="shipping_line">Shipping Line</Label>
          <Input
            id="shipping_line"
            placeholder="Shipping line company"
            value={data.shipping_line}
            onChange={e => updateField("shipping_line", e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="vessel_name">Vessel Name</Label>
          <Input
            id="vessel_name"
            placeholder="Name of the vessel"
            value={data.vessel_name}
            onChange={e => updateField("vessel_name", e.target.value)}
          />
        </div>
      </div>

      <div className="rounded-lg bg-blue-50 p-4">
        <p className="text-sm text-blue-800">
          <strong>Note:</strong> BL Number and Container Number are required
          fields. Shipping Line and Vessel Name are optional but recommended for
          better tracking.
        </p>
      </div>
    </div>
  );
}

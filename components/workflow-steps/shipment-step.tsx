"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { WorkflowFormData } from "../../types/workflow";

interface ShipmentStepProps {
  formData: WorkflowFormData;
  updateFormData: (
    field: keyof WorkflowFormData,
    value: WorkflowFormData[keyof WorkflowFormData]
  ) => void;
}

export function ShipmentStep({ formData, updateFormData }: ShipmentStepProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label className="text-sm font-medium">Shipment Duration *</Label>
        <Select
          value={formData.shipment_duration}
          onValueChange={value => updateFormData("shipment_duration", value)}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select shipment duration" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1 month">1 Month</SelectItem>
            <SelectItem value="2 months">2 Months</SelectItem>
            <SelectItem value="3 months">3 Months</SelectItem>
            <SelectItem value="6 months">6 Months</SelectItem>
            <SelectItem value="1 year">1 Year</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="anticipated-amount" className="text-sm font-medium">
          Total Anticipated Amount ({formData.currency}) *
        </Label>
        <Input
          id="anticipated-amount"
          type="number"
          placeholder="0.00"
          value={formData.anticipated_amount}
          onChange={e => updateFormData("anticipated_amount", e.target.value)}
          min="0"
          step="0.01"
          className="w-full"
        />
      </div>
    </div>
  );
}

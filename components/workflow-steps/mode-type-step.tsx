"use client";

import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { WorkflowFormData } from "../../types/workflow";

interface ModeTypeStepProps {
  formData: WorkflowFormData;
  updateFormData: (
    field: keyof WorkflowFormData,
    value: WorkflowFormData[keyof WorkflowFormData]
  ) => void;
}

export function ModeTypeStep({ formData, updateFormData }: ModeTypeStepProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Label className="text-sm font-medium">Shipment Type *</Label>
        <RadioGroup
          value={formData.shipment_type}
          onValueChange={value => updateFormData("shipment_type", value)}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <div className="flex flex-1 items-center space-x-2 rounded-lg border p-3 hover:bg-gray-50">
            <RadioGroupItem value="IMPORT" id="import" />
            <Label htmlFor="import" className="flex-1 cursor-pointer">
              Import
            </Label>
          </div>
          <div className="flex flex-1 items-center space-x-2 rounded-lg border p-3 hover:bg-gray-50">
            <RadioGroupItem value="EXPORT" id="export" />
            <Label htmlFor="export" className="flex-1 cursor-pointer">
              Export
            </Label>
          </div>
        </RadioGroup>
      </div>

      <div className="space-y-3">
        <Label className="text-sm font-medium">Shipment Mode *</Label>
        <RadioGroup
          value={formData.shipment_mode}
          onValueChange={value => updateFormData("shipment_mode", value)}
          className="grid grid-cols-1 gap-3 sm:grid-cols-2"
        >
          <div className="flex items-center space-x-2 rounded-lg border p-3 hover:bg-gray-50">
            <RadioGroupItem value="AIR" id="air" />
            <Label htmlFor="air" className="flex-1 cursor-pointer">
              Air Freight
            </Label>
          </div>
          <div className="flex items-center space-x-2 rounded-lg border p-3 hover:bg-gray-50">
            <RadioGroupItem value="LAND" id="land" />
            <Label htmlFor="land" className="flex-1 cursor-pointer">
              Land Freight
            </Label>
          </div>
          <div className="flex items-center space-x-2 rounded-lg border p-3 hover:bg-gray-50">
            <RadioGroupItem value="EXPRESS" id="express" />
            <Label htmlFor="express" className="flex-1 cursor-pointer">
              Express
            </Label>
          </div>
          <div className="flex items-center space-x-2 rounded-lg border p-3 hover:bg-gray-50">
            <RadioGroupItem value="SEA" id="sea" />
            <Label htmlFor="sea" className="flex-1 cursor-pointer">
              Sea Freight
            </Label>
          </div>
        </RadioGroup>
      </div>
    </div>
  );
}

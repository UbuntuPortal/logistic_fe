"use client";

import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { WorkflowFormData } from "../../types/workflow";

interface ModeTypeStepProps {
  formData: WorkflowFormData;
  updateFormData: (field: keyof WorkflowFormData, value: any) => void;
}

export function ModeTypeStep({ formData, updateFormData }: ModeTypeStepProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Label className="text-sm font-medium">Shipment Type *</Label>
        <RadioGroup
          value={formData.shipment_type}
          onValueChange={(value) => updateFormData("shipment_type", value)}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50 flex-1">
            <RadioGroupItem value="IMPORT" id="import" />
            <Label htmlFor="import" className="cursor-pointer flex-1">
              Import
            </Label>
          </div>
          <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50 flex-1">
            <RadioGroupItem value="EXPORT" id="export" />
            <Label htmlFor="export" className="cursor-pointer flex-1">
              Export
            </Label>
          </div>
        </RadioGroup>
      </div>

      <div className="space-y-3">
        <Label className="text-sm font-medium">Shipment Mode *</Label>
        <RadioGroup
          value={formData.shipment_mode}
          onValueChange={(value) => updateFormData("shipment_mode", value)}
          className="grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50">
            <RadioGroupItem value="AIR" id="air" />
            <Label htmlFor="air" className="cursor-pointer flex-1">
              Air Freight
            </Label>
          </div>
          <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50">
            <RadioGroupItem value="LAND" id="land" />
            <Label htmlFor="land" className="cursor-pointer flex-1">
              Land Freight
            </Label>
          </div>
          <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50">
            <RadioGroupItem value="SEA_FCL" id="seafcl" />
            <Label htmlFor="seafcl" className="cursor-pointer flex-1">
              Sea FCL
            </Label>
          </div>
          <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50">
            <RadioGroupItem value="SEA_LCL" id="sealcl" />
            <Label htmlFor="sealcl" className="cursor-pointer flex-1">
              Sea LCL
            </Label>
          </div>
        </RadioGroup>
      </div>
    </div>
  );
}

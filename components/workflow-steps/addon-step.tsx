"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { WorkflowFormData } from "../../types/workflow";

interface AddonStepProps {
  formData: WorkflowFormData;
  updateFormData: (
    field: keyof WorkflowFormData,
    value: WorkflowFormData[keyof WorkflowFormData]
  ) => void;
}

export function AddonStep({ formData, updateFormData }: AddonStepProps) {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base sm:text-lg">
            Additional Services
          </CardTitle>
          <CardDescription className="text-sm">
            Select optional services to enhance your workflow
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start space-x-3 rounded-lg border p-3 hover:bg-gray-50">
            <Checkbox
              id="trade-finance"
              checked={formData.track_finance}
              onCheckedChange={checked =>
                updateFormData("track_finance", checked)
              }
              className="mt-1"
            />
            <div className="flex-1 space-y-1">
              <Label
                htmlFor="trade-finance"
                className="cursor-pointer text-sm font-medium sm:text-base"
              >
                Trade Finance
              </Label>
              <p className="text-xs text-muted-foreground sm:text-sm">
                Access financing options for your shipments
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3 rounded-lg border p-3 hover:bg-gray-50">
            <Checkbox
              id="premium-support"
              checked={formData.premium_support}
              onCheckedChange={checked =>
                updateFormData("premium_support", checked)
              }
              className="mt-1"
            />
            <div className="flex-1 space-y-1">
              <Label
                htmlFor="premium-support"
                className="cursor-pointer text-sm font-medium sm:text-base"
              >
                Premium Support
              </Label>
              <p className="text-xs text-muted-foreground sm:text-sm">
                Get priority support and dedicated assistance
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

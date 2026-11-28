"use client";

import { useEffect } from "react";
import { FileText, CheckCircle2 } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

export type UploadDocumentsInfo = {
  insurance: boolean;
};

interface UploadDocumentsStepProps {
  data: UploadDocumentsInfo;
  onDataChange: (data: UploadDocumentsInfo) => void;
  onValidationChange: (isValid: boolean) => void;
}

export default function UploadDocumentsStep({
  data,
  onDataChange,
  onValidationChange,
}: UploadDocumentsStepProps) {
  useEffect(() => {
    // This step is always valid as insurance is optional
    onValidationChange(true);
  }, [onValidationChange]);

  const updateField = (field: keyof UploadDocumentsInfo, value: boolean) => {
    onDataChange({ ...data, [field]: value });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-2 text-primary">
        <FileText className="h-5 w-5" />
        <h3 className="text-lg font-semibold">Additional Options</h3>
      </div>

      <div className="space-y-4">
        <div className="flex items-start space-x-3 rounded-lg border border-gray-200 p-4">
          <Checkbox
            id="insurance"
            checked={data.insurance}
            onCheckedChange={checked =>
              updateField("insurance", checked as boolean)
            }
          />
          <div className="space-y-1">
            <Label
              htmlFor="insurance"
              className="cursor-pointer text-base font-medium"
            >
              Insurance Required
            </Label>
            <p className="text-sm text-gray-600">
              Check this if insurance is required for this shipment. Additional
              fees may apply.
            </p>
          </div>
        </div>

        {data.insurance && (
          <div className="flex items-center space-x-2 rounded-lg bg-green-50 p-3">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
            <p className="text-sm text-green-800">
              Insurance will be included with this shipment.
            </p>
          </div>
        )}
      </div>

      <div className="rounded-lg bg-blue-50 p-4">
        <p className="text-sm text-blue-800">
          <strong>Note:</strong> This step covers additional options for your
          shipment. Insurance is optional but recommended for valuable cargo.
        </p>
      </div>
    </div>
  );
}

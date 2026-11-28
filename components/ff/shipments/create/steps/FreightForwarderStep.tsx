"use client";

import { useEffect } from "react";
import { User } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export type FreightForwarderInfo = {
  bco_name: string;
  bco_email: string;
};

interface FreightForwarderStepProps {
  data: FreightForwarderInfo;
  onDataChange: (data: FreightForwarderInfo) => void;
  onValidationChange: (isValid: boolean) => void;
}

export default function FreightForwarderStep({
  data,
  onDataChange,
  onValidationChange,
}: FreightForwarderStepProps) {
  useEffect(() => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const isValid =
      data.bco_name.trim() !== "" &&
      data.bco_email.trim() !== "" &&
      emailRegex.test(data.bco_email);

    onValidationChange(isValid);
  }, [data, onValidationChange]);

  const updateField = (field: keyof FreightForwarderInfo, value: string) => {
    onDataChange({ ...data, [field]: value });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-2 text-primary">
        <User className="h-5 w-5" />
        <h3 className="text-lg font-semibold">BCO Information</h3>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="bco_name">BCO Name *</Label>
          <Input
            id="bco_name"
            placeholder="Beneficial Cargo Owner name"
            value={data.bco_name}
            onChange={e => updateField("bco_name", e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="bco_email">BCO Email *</Label>
          <Input
            id="bco_email"
            type="email"
            placeholder="bco@company.com"
            value={data.bco_email}
            onChange={e => updateField("bco_email", e.target.value)}
          />
        </div>
      </div>

      <div className="rounded-lg bg-yellow-50 p-4">
        <p className="text-sm text-yellow-800">
          <strong>Important:</strong> The BCO (Beneficial Cargo Owner)
          information is required for shipment processing. Ensure the email
          address is accurate as notifications will be sent here.
        </p>
      </div>
    </div>
  );
}

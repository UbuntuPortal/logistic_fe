"use client";

import { useEffect } from "react";
import { Calendar } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { timezones } from "@/lib/timezones";

export type ServiceInfo = {
  shipment_start_date: string;
  shipment_start_time: string;
  estimated_delivery: string;
  estimated_delivery_time: string;
  timezone: string;
};

interface ServiceInfoStepProps {
  data: ServiceInfo;
  onDataChange: (data: ServiceInfo) => void;
  onValidationChange: (isValid: boolean) => void;
}

export default function ServiceInfoStep({
  data,
  onDataChange,
  onValidationChange,
}: ServiceInfoStepProps) {
  useEffect(() => {
    const isValid =
      data.shipment_start_date.trim() !== "" &&
      data.shipment_start_time.trim() !== "" &&
      data.estimated_delivery.trim() !== "" &&
      data.estimated_delivery_time.trim() !== "";

    onValidationChange(isValid);
  }, [data, onValidationChange]);

  const updateField = (field: keyof ServiceInfo, value: string) => {
    onDataChange({ ...data, [field]: value });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-2 text-primary">
        <Calendar className="h-5 w-5" />
        <h3 className="text-lg font-semibold">Schedule Information</h3>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="shipment_start_date">Shipment Start Date *</Label>
          <Input
            id="shipment_start_date"
            type="date"
            value={data.shipment_start_date}
            onChange={e => updateField("shipment_start_date", e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="shipment_start_time">Shipment Start Time *</Label>
          <Input
            id="shipment_start_time"
            type="time"
            value={data.shipment_start_time}
            onChange={e => updateField("shipment_start_time", e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="estimated_delivery">Estimated Delivery Date *</Label>
          <Input
            id="estimated_delivery"
            type="date"
            value={data.estimated_delivery}
            onChange={e => updateField("estimated_delivery", e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="estimated_delivery_time">
            Estimated Delivery Time *
          </Label>
          <Input
            id="estimated_delivery_time"
            type="time"
            value={data.estimated_delivery_time}
            onChange={e =>
              updateField("estimated_delivery_time", e.target.value)
            }
          />
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="timezone">Timezone</Label>
          <select
            id="timezone"
            className="w-full rounded-md border border-gray-300 p-2"
            value={data.timezone}
            onChange={e => updateField("timezone", e.target.value)}
            aria-label="Timezone"
            title="Timezone"
          >
            <option value="">Select your timezone</option>

            {timezones.map(tz => (
              <option key={tz.name} value={tz.name}>
                {tz.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="rounded-lg bg-green-50 p-4">
        <p className="text-sm text-green-800">
          <strong>Tip:</strong> Ensure the delivery date is after the start
          date. Times should be in 24-hour format (HH:MM). Timezone helps with
          accurate scheduling.
        </p>
      </div>
    </div>
  );
}

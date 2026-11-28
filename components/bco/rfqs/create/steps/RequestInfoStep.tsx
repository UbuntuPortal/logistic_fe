"use client";

import { useEffect } from "react";
import { MapPin, Building2, User } from "lucide-react";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export type RequestInfo = {
  origin_port: string;
  destination_port: string;
  shipper: string;
  consignee: string;
  shipment_type: string;
  shipment_mode: string;
};

interface RequestInfoStepProps {
  data: RequestInfo;
  onDataChange: (data: RequestInfo) => void;
  onValidationChange?: (isValid: boolean) => void;
}

export default function RequestInfoStep({
  data,
  onDataChange,
  onValidationChange,
}: RequestInfoStepProps) {
  useEffect(() => {
    // Validate that required fields are filled
    const isValid =
      data.origin_port.trim() !== "" &&
      data.destination_port.trim() !== "" &&
      data.shipper !== "" &&
      data.consignee !== "" &&
      data.shipment_type !== "" &&
      data.shipment_mode !== "";

    onValidationChange?.(isValid);
  }, [data, onValidationChange]);

  const updateField = (field: keyof RequestInfo, value: string) => {
    const updatedData = {
      ...data,
      [field]: value,
    };
    onDataChange(updatedData);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-10">
      {/* Origin and Destination Section */}
      <div className="space-y-6">
        <div className="space-y-4">
          <Label
            htmlFor="origin"
            className="text-base font-semibold text-gray-900"
          >
            Origin
          </Label>
          <div className="relative">
            <Input
              id="origin"
              placeholder="Enter a location"
              value={data.origin_port}
              onChange={e => updateField("origin_port", e.target.value)}
              className="h-12 rounded-lg border-gray-300 pl-12 text-base focus:border-primary focus:ring-primary"
            />
            <MapPin className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          </div>
        </div>

        <div className="space-y-4">
          <Label
            htmlFor="destination"
            className="text-base font-semibold text-gray-900"
          >
            Destination
          </Label>
          <div className="relative">
            <Input
              id="destination"
              placeholder="Enter a location"
              value={data.destination_port}
              onChange={e => updateField("destination_port", e.target.value)}
              className="h-12 rounded-lg border-gray-300 pl-12 text-base focus:border-primary focus:ring-primary"
            />
            <MapPin className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          </div>
        </div>
      </div>

      {/* Shipper and Consignee Section */}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <div className="space-y-4">
          <Label
            htmlFor="shipper"
            className="text-base font-semibold text-gray-900"
          >
            Shipper
          </Label>
          <div className="relative">
            <Input
              id="shipper"
              placeholder="Enter shipper company name"
              value={data.shipper}
              onChange={e => updateField("shipper", e.target.value)}
              className="h-12 rounded-lg border-gray-300 pl-12 text-base focus:border-primary focus:ring-primary"
            />
            <Building2 className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          </div>
          {/* <Select
            value={data.shipper}
            onValueChange={value => updateField("shipper", value)}
          >
            <SelectTrigger className="h-12 rounded-lg border-gray-300 text-base">
              <SelectValue placeholder="Please select" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="shipper1">ABC Trading Corp</SelectItem>
              <SelectItem value="shipper2">Global Imports Ltd</SelectItem>
              <SelectItem value="shipper3">Express Logistics Inc</SelectItem>
            </SelectContent>
          </Select> */}
        </div>

        <div className="space-y-4">
          <Label
            htmlFor="consignee"
            className="text-base font-semibold text-gray-900"
          >
            Consignee
          </Label>
          <div className="relative">
            <Input
              id="consignee"
              placeholder="Enter consignee company name"
              value={data.consignee}
              onChange={e => updateField("consignee", e.target.value)}
              className="h-12 rounded-lg border-gray-300 pl-12 text-base focus:border-primary focus:ring-primary"
            />
            <User className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          </div>
        </div>
      </div>

      {/* Shipment Type Section */}
      <div className="space-y-6">
        <Label className="text-base font-semibold text-gray-900">
          Shipment type
        </Label>
        <RadioGroup
          value={data.shipment_type}
          onValueChange={value => updateField("shipment_type", value)}
          className="flex gap-8"
        >
          <div className="flex items-center space-x-3">
            <RadioGroupItem
              value="import"
              id="import"
              className="h-5 w-5 border-2 border-gray-300"
            />
            <Label
              htmlFor="import"
              className="cursor-pointer text-base font-medium"
            >
              Import
            </Label>
          </div>
          <div className="flex items-center space-x-3">
            <RadioGroupItem
              value="export"
              id="export"
              className="h-5 w-5 border-2 border-gray-300"
            />
            <Label
              htmlFor="export"
              className="cursor-pointer text-base font-medium"
            >
              Export
            </Label>
          </div>
        </RadioGroup>
      </div>

      {/* Shipment Mode Section */}
      <div className="space-y-6">
        <Label className="text-base font-semibold text-gray-900">
          Shipment mode
        </Label>
        <RadioGroup
          value={data.shipment_mode}
          onValueChange={value => updateField("shipment_mode", value)}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          <div className="flex items-center space-x-3">
            <RadioGroupItem
              value="air freight"
              id="airFreight"
              className="h-5 w-5 border-2 border-gray-300"
            />
            <Label
              htmlFor="airFreight"
              className="cursor-pointer text-base font-medium"
            >
              Air Freight
            </Label>
          </div>
          <div className="flex items-center space-x-3">
            <RadioGroupItem
              value="land freight"
              id="landFreight"
              className="h-5 w-5 border-2 border-gray-300"
            />
            <Label
              htmlFor="landFreight"
              className="cursor-pointer text-base font-medium"
            >
              Land Freight
            </Label>
          </div>
          <div className="flex items-center space-x-3">
            <RadioGroupItem
              value="sea freight ssl"
              id="seaFreightFCL"
              className="h-5 w-5 border-2 border-gray-300"
            />
            <Label
              htmlFor="seaFreightFCL"
              className="cursor-pointer text-base font-medium"
            >
              Sea Freight FCL
            </Label>
          </div>
          <div className="flex items-center space-x-3">
            <RadioGroupItem
              value="sea freight lcl"
              id="seaFreightLCL"
              className="h-5 w-5 border-2 border-gray-300"
            />
            <Label
              htmlFor="seaFreightLCL"
              className="cursor-pointer text-base font-medium"
            >
              Sea Freight LCL
            </Label>
          </div>
        </RadioGroup>
      </div>
    </div>
  );
}

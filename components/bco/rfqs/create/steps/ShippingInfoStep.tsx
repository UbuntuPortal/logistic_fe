"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";

export type ShippingInfo = {
  bl_number: string;
  container_numbers: string[];
  container_quantity: string;
  container_size: string;
  container_type: string;
  shipping_line: string;
  vessel_name: string;
};

interface ShippingInfoStepProps {
  data: ShippingInfo;
  onDataChange: (data: ShippingInfo) => void;
  onValidationChange?: (isValid: boolean) => void;
}

export default function ShippingInfoStep({
  data,
  onDataChange,
  onValidationChange,
}: ShippingInfoStepProps) {
  const [containerInput, setContainerInput] = useState("");

  useEffect(() => {
    // Validate required fields
    const isValid =
      data.bl_number.trim() !== "" &&
      data.container_numbers.length > 0 &&
      data.container_quantity.trim() !== "" &&
      data.container_size !== "" &&
      data.container_type !== "" &&
      data.shipping_line.trim() !== "" &&
      data.vessel_name.trim() !== "";

    onValidationChange?.(isValid);
  }, [data, onValidationChange]);

  const updateField = (
    field: keyof ShippingInfo,
    value: ShippingInfo[keyof ShippingInfo]
  ) => {
    const updatedData = {
      ...data,
      [field]: value,
    };
    onDataChange(updatedData);
  };

  const addContainerNumber = () => {
    if (
      containerInput.trim() &&
      !data.container_numbers.includes(containerInput.trim())
    ) {
      const updatedNumbers = [...data.container_numbers, containerInput.trim()];
      updateField("container_numbers", updatedNumbers);
      setContainerInput("");
    }
  };

  const removeContainerNumber = (numberToRemove: string) => {
    const updatedNumbers = data.container_numbers.filter(
      num => num !== numberToRemove
    );
    updateField("container_numbers", updatedNumbers);
  };

  const handleContainerInputKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addContainerNumber();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="mb-2 text-xl font-semibold">Shipping Info</h3>
        <p className="text-muted-foreground">Specify shipping details</p>
      </div>

      <div className="space-y-6">
        {/* BL Number */}
        <div className="space-y-2">
          <Label htmlFor="bl-number">BL Number</Label>
          <Input
            id="bl-number"
            placeholder="Enter BL Number"
            value={data.bl_number}
            onChange={e => updateField("bl_number", e.target.value)}
          />
        </div>

        {/* Container Numbers */}
        <div className="space-y-3">
          <Label htmlFor="container-numbers">
            Container Number(S){" "}
            <span className="text-sm text-muted-foreground">
              Separate Multiple With The Space Key
            </span>
          </Label>
          <div className="space-y-2">
            <div className="flex gap-2">
              <Input
                id="container-numbers"
                placeholder="Enter container number"
                value={containerInput}
                onChange={e => setContainerInput(e.target.value)}
                onKeyPress={handleContainerInputKeyPress}
                className="flex-1"
              />
              <Button
                type="button"
                onClick={addContainerNumber}
                disabled={!containerInput.trim()}
              >
                Add
              </Button>
            </div>
            {data.container_numbers.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {data.container_numbers.map(number => (
                  <Badge
                    key={number}
                    variant="secondary"
                    className="flex items-center gap-1"
                  >
                    {number}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-4 w-4 p-0 hover:bg-transparent"
                      onClick={() => removeContainerNumber(number)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Container Quantity */}
        <div className="space-y-2">
          <Label htmlFor="container-quantity">Container Quantity</Label>
          <Input
            id="container-quantity"
            placeholder="Enter quantity"
            value={data.container_quantity}
            onChange={e => updateField("container_quantity", e.target.value)}
          />
        </div>

        {/* Container Size */}
        <div className="space-y-3">
          <Label>Container Size</Label>
          <RadioGroup
            value={data.container_size}
            onValueChange={value => updateField("container_size", value)}
            className="flex gap-6"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="20ft" id="20ft" />
              <Label htmlFor="20ft">20 FT</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="40ft" id="40ft" />
              <Label htmlFor="40ft">40 FT</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="45ft" id="45ft" />
              <Label htmlFor="45ft">45 FT</Label>
            </div>
          </RadioGroup>
        </div>

        {/* Container Type */}
        <div className="space-y-3">
          <Label>Container Type</Label>
          <RadioGroup
            value={data.container_type}
            onValueChange={value => updateField("container_type", value)}
            className="flex gap-6"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="dry" id="dry" />
              <Label htmlFor="dry">Dry</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="highCube" id="highCube" />
              <Label htmlFor="highCube">High Cube</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="reefers" id="reefers" />
              <Label htmlFor="reefers">Reefers</Label>
            </div>
          </RadioGroup>
        </div>

        {/* Shipping Line */}
        <div className="space-y-2">
          <Label htmlFor="shipping-line">Shipping Line</Label>
          <Input
            id="shipping-line"
            placeholder="Enter shipping line"
            value={data.shipping_line}
            onChange={e => updateField("shipping_line", e.target.value)}
          />
        </div>

        {/* Vessel Name */}
        <div className="space-y-2">
          <Label htmlFor="vessel-name">Vessel Name</Label>
          <Input
            id="vessel-name"
            placeholder="Enter vessel name"
            value={data.vessel_name}
            onChange={e => updateField("vessel_name", e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}

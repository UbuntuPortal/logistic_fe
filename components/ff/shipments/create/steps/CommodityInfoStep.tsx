"use client";

import { useEffect } from "react";
import { Package } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type CommodityInfo = {
  commodity_name: string;
  cargo_description: string;
  total_cargo_weight: string;
  cargo_quantity: number;
  cargo_weight_measurement: "Kilograms (kg)" | "Pounds (lbs)" | "Tons (t)";
  packaging: string;
};

interface CommodityInfoStepProps {
  data: CommodityInfo;
  onDataChange: (data: CommodityInfo) => void;
  onValidationChange: (isValid: boolean) => void;
}

const packagingOptions = [
  "Boxes and cartons",
  "Plates & Crates",
  "Drums and barrels",
  "Bags and Sacks",
  "International Bulk",
  "container(IBCs)",
  "Tank Container",
  "Pallets",
  "Rolls",
  "Loose Cargo",
  "Dunnage",
  "Protective Material( bubble wrap, padding)",
  "Freed cargo",
  "Other",
];

export default function CommodityInfoStep({
  data,
  onDataChange,
  onValidationChange,
}: CommodityInfoStepProps) {
  useEffect(() => {
    const isValid =
      data.commodity_name.trim() !== "" &&
      data.cargo_description.trim() !== "" &&
      data.total_cargo_weight.trim() !== "" &&
      data.cargo_quantity > 0 &&
      data.packaging.trim() !== "";

    onValidationChange(isValid);
  }, [data, onValidationChange]);

  const updateField = (field: keyof CommodityInfo, value: string | number) => {
    onDataChange({ ...data, [field]: value });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-2 text-primary">
        <Package className="h-5 w-5" />
        <h3 className="text-lg font-semibold">Commodity Information</h3>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="commodity_name">Commodity Name *</Label>
          <Input
            id="commodity_name"
            placeholder="e.g., Electronics"
            value={data.commodity_name}
            onChange={e => updateField("commodity_name", e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="cargo_quantity">Cargo Quantity *</Label>
          <Input
            id="cargo_quantity"
            type="number"
            placeholder="Number of units"
            value={data.cargo_quantity || ""}
            onChange={e =>
              updateField("cargo_quantity", parseInt(e.target.value) || 0)
            }
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="total_cargo_weight">Total Cargo Weight *</Label>
          <Input
            id="total_cargo_weight"
            placeholder="e.g., 1000.50"
            value={data.total_cargo_weight}
            onChange={e => updateField("total_cargo_weight", e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="cargo_weight_measurement">Weight Measurement *</Label>
          <Select
            value={data.cargo_weight_measurement}
            onValueChange={value =>
              updateField("cargo_weight_measurement", value)
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Select measurement unit" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Kilograms (kg)">Kilograms (kg)</SelectItem>
              <SelectItem value="Pounds (lbs)">Pounds (lbs)</SelectItem>
              <SelectItem value="Tons (t)">Tons (t)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="packaging">Packaging Type *</Label>
          <Select
            value={data.packaging}
            onValueChange={value => updateField("packaging", value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select packaging type" />
            </SelectTrigger>
            <SelectContent>
              {packagingOptions.map(option => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="cargo_description">Cargo Description *</Label>
          <Textarea
            id="cargo_description"
            placeholder="Detailed description of the cargo..."
            className="min-h-[100px]"
            value={data.cargo_description}
            onChange={e => updateField("cargo_description", e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}

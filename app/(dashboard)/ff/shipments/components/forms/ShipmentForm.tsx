"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Package, Ship, User } from "lucide-react";

// Zod schema matching API requirements
const shipmentSchema = z.object({
  origin_port: z.string().min(1, "Origin port is required").max(255),
  destination_port: z.string().min(1, "Destination port is required").max(255),
  shipper: z.string().min(1, "Shipper is required").max(255),
  consignee_number: z.string().min(1, "Consignee number is required").max(255),
  commodity_name: z.string().min(1, "Commodity name is required").max(255),
  cargo_description: z.string().min(1, "Cargo description is required"),
  total_cargo_weight: z.string().min(1, "Total cargo weight is required"),
  shipment_type: z.enum(["Import", "Export"]),
  shipment_mode: z.enum([
    "Air Freight",
    "Land Freight",
    "Sea Freight SSL",
    "Sea Freight LCL",
    "Sea Freight FCL",
  ]),
  bl_number: z.string().min(1, "BL number is required").max(100),
  container_number: z.string().min(1, "Container number is required").max(100),
  shipment_start_time: z.string().min(1, "Start time is required"),
  estimated_delivery_time: z
    .string()
    .min(1, "Estimated delivery time is required"),
  shipment_start_date: z.string().min(1, "Start date is required"),
  bco_name: z.string().min(1, "BCO name is required").max(255),
  estimated_delivery: z.string().min(1, "Estimated delivery date is required"),
  bco_email: z.string().email("Valid email is required").max(254),
  cargo_quantity: z.number().min(1, "Cargo quantity must be at least 1"),
  // Optional fields
  shipping_line: z.string().max(255).optional(),
  vessel_name: z.string().max(255).optional(),
  insurance: z.boolean().optional(),
  packaging: z
    .enum([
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
    ])
    .optional(),
  cargo_weight_measurement: z
    .enum(["Kilograms (kg)", "Pounds (lbs)", "Tons (t)"])
    .optional(),
  timezone: z.string().max(50).optional(),
});

type ShipmentFormData = z.infer<typeof shipmentSchema>;

interface ShipmentFormProps {
  mode: "create" | "edit";
  initialData?: Partial<ShipmentFormData>;
  onSubmit: (data: ShipmentFormData) => Promise<void>;
  isLoading?: boolean;
}

export function ShipmentForm({
  mode,
  initialData,
  onSubmit,
  isLoading,
}: ShipmentFormProps) {
  const [step, setStep] = useState(1);
  const totalSteps = 4;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ShipmentFormData>({
    resolver: zodResolver(shipmentSchema),
    defaultValues: {
      insurance: false,
      cargo_weight_measurement: "Kilograms (kg)",
      timezone: "UTC",
      ...initialData,
    },
  });

  const shipmentType = watch("shipment_type");
  const shipmentMode = watch("shipment_mode");

  const nextStep = () => setStep(prev => Math.min(prev + 1, totalSteps));
  const prevStep = () => setStep(prev => Math.max(prev - 1, 1));

  const renderStepIndicator = () => (
    <div className="mb-8 flex items-center justify-center space-x-2">
      {Array.from({ length: totalSteps }, (_, i) => (
        <div key={i} className="flex items-center">
          <div
            className={`flex h-8 w-8 items-center justify-center rounded-full ${
              step > i + 1
                ? "bg-green-500 text-white"
                : step === i + 1
                  ? "bg-blue-500 text-white"
                  : "bg-gray-200 text-gray-600"
            }`}
          >
            {i + 1}
          </div>
          {i < totalSteps - 1 && (
            <div
              className={`h-0.5 w-12 ${
                step > i + 1 ? "bg-green-500" : "bg-gray-200"
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );

  const renderStep1 = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Ship className="mr-2 h-5 w-5" />
          Basic Shipment Information
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <Label htmlFor="shipment_type">Shipment Type *</Label>
            <Select
              value={shipmentType}
              onValueChange={value =>
                setValue("shipment_type", value as "Import" | "Export")
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select shipment type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Import">Import</SelectItem>
                <SelectItem value="Export">Export</SelectItem>
              </SelectContent>
            </Select>
            {errors.shipment_type && (
              <p className="text-sm text-red-500">
                {errors.shipment_type.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="shipment_mode">Shipment Mode *</Label>
            <Select
              value={shipmentMode}
              onValueChange={value =>
                setValue(
                  "shipment_mode",
                  value as ShipmentFormData["shipment_mode"]
                )
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select shipment mode" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Air Freight">Air Freight</SelectItem>
                <SelectItem value="Land Freight">Land Freight</SelectItem>
                <SelectItem value="Sea Freight SSL">Sea Freight SSL</SelectItem>
                <SelectItem value="Sea Freight LCL">Sea Freight LCL</SelectItem>
                <SelectItem value="Sea Freight FCL">Sea Freight FCL</SelectItem>
              </SelectContent>
            </Select>
            {errors.shipment_mode && (
              <p className="text-sm text-red-500">
                {errors.shipment_mode.message}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <Label htmlFor="origin_port">Origin Port *</Label>
            <Input
              id="origin_port"
              {...register("origin_port")}
              placeholder="e.g., Shanghai Port"
            />
            {errors.origin_port && (
              <p className="text-sm text-red-500">
                {errors.origin_port.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="destination_port">Destination Port *</Label>
            <Input
              id="destination_port"
              {...register("destination_port")}
              placeholder="e.g., Los Angeles Port"
            />
            {errors.destination_port && (
              <p className="text-sm text-red-500">
                {errors.destination_port.message}
              </p>
            )}
          </div>
        </div>

        {shipmentMode?.includes("Sea") && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="shipping_line">Shipping Line</Label>
              <Input
                id="shipping_line"
                {...register("shipping_line")}
                placeholder="e.g., Maersk Line"
              />
            </div>

            <div>
              <Label htmlFor="vessel_name">Vessel Name</Label>
              <Input
                id="vessel_name"
                {...register("vessel_name")}
                placeholder="e.g., MSC Oscar"
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );

  const renderStep2 = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Package className="mr-2 h-5 w-5" />
          Cargo Details
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <Label htmlFor="commodity_name">Commodity Name *</Label>
          <Input
            id="commodity_name"
            {...register("commodity_name")}
            placeholder="e.g., Electronics, Textiles"
          />
          {errors.commodity_name && (
            <p className="text-sm text-red-500">
              {errors.commodity_name.message}
            </p>
          )}
        </div>

        <div>
          <Label htmlFor="cargo_description">Cargo Description *</Label>
          <Textarea
            id="cargo_description"
            {...register("cargo_description")}
            placeholder="Detailed description of the cargo..."
            rows={3}
          />
          {errors.cargo_description && (
            <p className="text-sm text-red-500">
              {errors.cargo_description.message}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <Label htmlFor="cargo_quantity">Cargo Quantity *</Label>
            <Input
              id="cargo_quantity"
              type="number"
              {...register("cargo_quantity", { valueAsNumber: true })}
              placeholder="e.g., 100"
            />
            {errors.cargo_quantity && (
              <p className="text-sm text-red-500">
                {errors.cargo_quantity.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="total_cargo_weight">Total Weight *</Label>
            <Input
              id="total_cargo_weight"
              {...register("total_cargo_weight")}
              placeholder="e.g., 2500.50"
            />
            {errors.total_cargo_weight && (
              <p className="text-sm text-red-500">
                {errors.total_cargo_weight.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="cargo_weight_measurement">Weight Unit</Label>
            <Select
              onValueChange={value =>
                setValue(
                  "cargo_weight_measurement",
                  value as ShipmentFormData["cargo_weight_measurement"]
                )
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select unit" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Kilograms (kg)">Kilograms (kg)</SelectItem>
                <SelectItem value="Pounds (lbs)">Pounds (lbs)</SelectItem>
                <SelectItem value="Tons (t)">Tons (t)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <Label htmlFor="packaging">Packaging Type</Label>
          <Select
            onValueChange={value =>
              setValue("packaging", value as ShipmentFormData["packaging"])
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Select packaging type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Boxes and cartons">
                Boxes and cartons
              </SelectItem>
              <SelectItem value="Plates & Crates">Plates & Crates</SelectItem>
              <SelectItem value="Drums and barrels">
                Drums and barrels
              </SelectItem>
              <SelectItem value="Bags and Sacks">Bags and Sacks</SelectItem>
              <SelectItem value="Pallets">Pallets</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <Label htmlFor="bl_number">Bill of Lading Number *</Label>
            <Input
              id="bl_number"
              {...register("bl_number")}
              placeholder="e.g., MSKU123456789"
            />
            {errors.bl_number && (
              <p className="text-sm text-red-500">{errors.bl_number.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="container_number">Container Number *</Label>
            <Input
              id="container_number"
              {...register("container_number")}
              placeholder="e.g., MSKU1234567"
            />
            {errors.container_number && (
              <p className="text-sm text-red-500">
                {errors.container_number.message}
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const renderStep3 = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <User className="mr-2 h-5 w-5" />
          Party Information
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <Label htmlFor="shipper">Shipper *</Label>
          <Input
            id="shipper"
            {...register("shipper")}
            placeholder="Shipper company name"
          />
          {errors.shipper && (
            <p className="text-sm text-red-500">{errors.shipper.message}</p>
          )}
        </div>

        <div>
          <Label htmlFor="consignee_number">Consignee Number *</Label>
          <Input
            id="consignee_number"
            {...register("consignee_number")}
            placeholder="Consignee identification number"
          />
          {errors.consignee_number && (
            <p className="text-sm text-red-500">
              {errors.consignee_number.message}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <Label htmlFor="bco_name">BCO Name *</Label>
            <Input
              id="bco_name"
              {...register("bco_name")}
              placeholder="Beneficial Cargo Owner name"
            />
            {errors.bco_name && (
              <p className="text-sm text-red-500">{errors.bco_name.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="bco_email">BCO Email *</Label>
            <Input
              id="bco_email"
              type="email"
              {...register("bco_email")}
              placeholder="bco@company.com"
            />
            {errors.bco_email && (
              <p className="text-sm text-red-500">{errors.bco_email.message}</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const renderStep4 = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Calendar className="mr-2 h-5 w-5" />
          Schedule & Additional Options
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <Label htmlFor="shipment_start_date">Start Date *</Label>
            <Input
              id="shipment_start_date"
              type="date"
              {...register("shipment_start_date")}
            />
            {errors.shipment_start_date && (
              <p className="text-sm text-red-500">
                {errors.shipment_start_date.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="shipment_start_time">Start Time *</Label>
            <Input
              id="shipment_start_time"
              type="time"
              {...register("shipment_start_time")}
            />
            {errors.shipment_start_time && (
              <p className="text-sm text-red-500">
                {errors.shipment_start_time.message}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <Label htmlFor="estimated_delivery">
              Estimated Delivery Date *
            </Label>
            <Input
              id="estimated_delivery"
              type="date"
              {...register("estimated_delivery")}
            />
            {errors.estimated_delivery && (
              <p className="text-sm text-red-500">
                {errors.estimated_delivery.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="estimated_delivery_time">
              Estimated Delivery Time *
            </Label>
            <Input
              id="estimated_delivery_time"
              type="time"
              {...register("estimated_delivery_time")}
            />
            {errors.estimated_delivery_time && (
              <p className="text-sm text-red-500">
                {errors.estimated_delivery_time.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <Label htmlFor="timezone">Timezone</Label>
          <Input
            id="timezone"
            {...register("timezone")}
            placeholder="e.g., UTC, EST, PST"
          />
        </div>

        <div className="flex items-center space-x-2">
          <Checkbox
            id="insurance"
            onCheckedChange={checked => setValue("insurance", !!checked)}
          />
          <Label htmlFor="insurance">Add Insurance Coverage</Label>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {renderStepIndicator()}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
        {step === 4 && renderStep4()}

        <div className="flex justify-between">
          <Button
            type="button"
            variant="outline"
            onClick={prevStep}
            disabled={step === 1}
          >
            Previous
          </Button>

          <div className="flex space-x-2">
            {step < totalSteps ? (
              <Button type="button" onClick={nextStep}>
                Next
              </Button>
            ) : (
              <Button type="submit" disabled={isLoading}>
                {isLoading
                  ? "Creating..."
                  : mode === "create"
                    ? "Create Shipment"
                    : "Update Shipment"}
              </Button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}

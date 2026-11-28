"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
// import { Textarea } from "@/components/ui/textarea";
import { useRequestActions } from "@/lib/api/hooks/useRequestActions";
import type { RequestData } from "@/hooks/useRequests";

type FormDataFields = Omit<
  RequestData,
  | "id"
  | "credential_invoice"
  | "packing_list"
  | "bill_of_landing"
  | "bl_number"
  | "container_numbers"
  | "shipping_line"
  | "vessel_name"
  | "bco_type"
  | "status"
  | "created_at"
>;

// Schema for request editing with proper enums
const editRequestSchema = z.object({
  origin_port: z.string().min(1, "Origin port is required"),
  destination_port: z.string().min(1, "Destination port is required"),
  shipper: z.string().min(1, "Shipper is required"),
  consignee: z.string().min(1, "Consignee is required"),
  shipment_type: z.enum(["import", "export"]),
  shipment_mode: z.enum([
    "air freight",
    "land freigt",
    "sea freight ssl",
    "sea freight lcl",
  ]),
  commodity_name: z.string().min(1, "Commodity name is required"),
  package_type: z.string().min(1, "Package type is required"),
  package_weight_net: z.number().min(0.1, "Net weight must be greater than 0"),
  package_weight_gross: z
    .number()
    .min(0.1, "Gross weight must be greater than 0"),
  cargo_value: z.string().min(1, "Cargo value is required"),
  service_type: z.enum([
    "sea_shipping",
    "cargo_insurance",
    "customs_clearance",
    "trade_finance",
    "warehousing",
    "truck_shipping",
    "railway_shipping",
    "air_shipping",
    "multimodal_solution",
  ]),
  shipment_date: z.string().min(1, "Shipment date is required"),
});

type EditRequestForm = z.infer<typeof editRequestSchema>;
type ServiceType = EditRequestForm["service_type"];

interface EditRequestModalProps {
  request: RequestData | null;
  isOpen: boolean;
  onClose: () => void;
}

export function EditRequestModal({
  request,
  isOpen,
  onClose,
}: EditRequestModalProps) {
  const { updateRequest, isUpdating } = useRequestActions();

  const form = useForm<EditRequestForm>({
    resolver: zodResolver(editRequestSchema),
    defaultValues: {
      origin_port: "",
      destination_port: "",
      shipper: "",
      consignee: "",
      shipment_type: "import",
      shipment_mode: "air freight",
      commodity_name: "",
      package_type: "",
      package_weight_net: 0,
      package_weight_gross: 0,
      cargo_value: "",
      service_type: "sea_shipping",
      shipment_date: "",
    },
  });

  // Populate form when request data changes
  useEffect(() => {
    if (request && isOpen) {
      // console.log("Populating form with request data:", request);

      // Use API values directly without mapping
      const formData: FormDataFields = {
        origin_port: request.origin_port || "",
        destination_port: request.destination_port || "",
        shipper: request.shipper || "",
        consignee: request.consignee || "",
        shipment_type: request.shipment_type || "",
        shipment_mode: request.shipment_mode || "",
        commodity_name: request.commodity_name || "",
        package_type: request.package_type || "",
        package_weight_net: Number(request.package_weight_net) || 0,
        package_weight_gross: Number(request.package_weight_gross) || 0,
        cargo_value: request.cargo_value || "",
        service_type: request.service_type || "",
        shipment_date: request.shipment_date
          ? new Date(request.shipment_date).toISOString().split("T")[0]
          : "",
        bco_name: request.bco_name || "",
        bco_email: request.bco_email || "",
      };

      // console.log("Form data being set:", formData);
      form.reset(formData);

      // Force trigger re-render for selects
      setTimeout(() => {
        form.trigger();
      }, 100);
    }
  }, [request, isOpen, form]);

  const onSubmit = (data: EditRequestForm) => {
    if (!request) return;

    updateRequest(
      { requestId: request.id, data },
      {
        onSuccess: () => {
          onClose();
        },
      }
    );
  };

  const handleClose = () => {
    form.reset();
    onClose();
  };

  if (!request) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Request</DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Origin Port */}
            <div>
              <Label htmlFor="origin_port">Origin Port</Label>
              <Input
                id="origin_port"
                {...form.register("origin_port")}
                placeholder="e.g., Lagos Port"
              />
              {form.formState.errors.origin_port && (
                <p className="mt-1 text-sm text-red-600">
                  {form.formState.errors.origin_port.message}
                </p>
              )}
            </div>

            {/* Destination Port */}
            <div>
              <Label htmlFor="destination_port">Destination Port</Label>
              <Input
                id="destination_port"
                {...form.register("destination_port")}
                placeholder="e.g., Shanghai Port"
              />
              {form.formState.errors.destination_port && (
                <p className="mt-1 text-sm text-red-600">
                  {form.formState.errors.destination_port.message}
                </p>
              )}
            </div>

            {/* Shipper */}
            <div>
              <Label htmlFor="shipper">Shipper</Label>
              <Input
                id="shipper"
                {...form.register("shipper")}
                placeholder="Shipper company name"
              />
              {form.formState.errors.shipper && (
                <p className="mt-1 text-sm text-red-600">
                  {form.formState.errors.shipper.message}
                </p>
              )}
            </div>

            {/* Consignee */}
            <div>
              <Label htmlFor="consignee">Consignee</Label>
              <Input
                id="consignee"
                {...form.register("consignee")}
                placeholder="Consignee company name"
              />
              {form.formState.errors.consignee && (
                <p className="mt-1 text-sm text-red-600">
                  {form.formState.errors.consignee.message}
                </p>
              )}
            </div>

            {/* Shipment Type */}
            <div>
              <Label htmlFor="shipment_type">Shipment Type</Label>
              <Select
                value={form.watch("shipment_type") || ""}
                onValueChange={value =>
                  form.setValue("shipment_type", value as "import" | "export", {
                    shouldValidate: true,
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select shipment type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="import">Import</SelectItem>
                  <SelectItem value="export">Export</SelectItem>
                </SelectContent>
              </Select>
              {form.formState.errors.shipment_type && (
                <p className="mt-1 text-sm text-red-600">
                  {form.formState.errors.shipment_type.message}
                </p>
              )}
            </div>

            {/* Shipment Mode */}
            <div>
              <Label htmlFor="shipment_mode">Shipment Mode</Label>
              <Select
                value={form.watch("shipment_mode") || ""}
                onValueChange={value =>
                  form.setValue(
                    "shipment_mode",
                    value as
                      | "air freight"
                      | "land freigt"
                      | "sea freight ssl"
                      | "sea freight lcl",
                    { shouldValidate: true }
                  )
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select shipment mode" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="air freight">Air Freight</SelectItem>
                  <SelectItem value="land freigt">Land Freight</SelectItem>
                  <SelectItem value="sea freight ssl">
                    Sea Freight SSL
                  </SelectItem>
                  <SelectItem value="sea freight lcl">
                    Sea Freight LCL
                  </SelectItem>
                </SelectContent>
              </Select>
              {form.formState.errors.shipment_mode && (
                <p className="mt-1 text-sm text-red-600">
                  {form.formState.errors.shipment_mode.message}
                </p>
              )}
            </div>

            {/* Commodity Name */}
            <div>
              <Label htmlFor="commodity_name">Commodity</Label>
              <Input
                id="commodity_name"
                {...form.register("commodity_name")}
                placeholder="e.g., Electronics"
              />
              {form.formState.errors.commodity_name && (
                <p className="mt-1 text-sm text-red-600">
                  {form.formState.errors.commodity_name.message}
                </p>
              )}
            </div>

            {/* Package Type */}
            <div>
              <Label htmlFor="package_type">Package Type</Label>
              <Input
                id="package_type"
                {...form.register("package_type")}
                placeholder="e.g., Carton, Pallet"
              />
              {form.formState.errors.package_type && (
                <p className="mt-1 text-sm text-red-600">
                  {form.formState.errors.package_type.message}
                </p>
              )}
            </div>

            {/* Net Weight */}
            <div>
              <Label htmlFor="package_weight_net">Net Weight (kg)</Label>
              <Input
                id="package_weight_net"
                type="number"
                step="0.1"
                {...form.register("package_weight_net", {
                  valueAsNumber: true,
                })}
                placeholder="e.g., 100.5"
              />
              {form.formState.errors.package_weight_net && (
                <p className="mt-1 text-sm text-red-600">
                  {form.formState.errors.package_weight_net.message}
                </p>
              )}
            </div>

            {/* Gross Weight */}
            <div>
              <Label htmlFor="package_weight_gross">Gross Weight (kg)</Label>
              <Input
                id="package_weight_gross"
                type="number"
                step="0.1"
                {...form.register("package_weight_gross", {
                  valueAsNumber: true,
                })}
                placeholder="e.g., 110.5"
              />
              {form.formState.errors.package_weight_gross && (
                <p className="mt-1 text-sm text-red-600">
                  {form.formState.errors.package_weight_gross.message}
                </p>
              )}
            </div>

            {/* Cargo Value */}
            <div>
              <Label htmlFor="cargo_value">Cargo Value (USD)</Label>
              <Input
                id="cargo_value"
                {...form.register("cargo_value")}
                placeholder="e.g., 50000"
              />
              {form.formState.errors.cargo_value && (
                <p className="mt-1 text-sm text-red-600">
                  {form.formState.errors.cargo_value.message}
                </p>
              )}
            </div>

            {/* Service Type */}
            <div>
              <Label htmlFor="service_type">Service Type</Label>
              <Select
                value={form.watch("service_type") || ""}
                onValueChange={value =>
                  form.setValue("service_type", value as ServiceType, {
                    shouldValidate: true,
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select service type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sea_shipping">Sea Shipping</SelectItem>
                  <SelectItem value="cargo_insurance">
                    Cargo Insurance
                  </SelectItem>
                  <SelectItem value="customs_clearance">
                    Customs Clearance
                  </SelectItem>
                  <SelectItem value="trade_finance">Trade Finance</SelectItem>
                  <SelectItem value="warehousing">Warehousing</SelectItem>
                  <SelectItem value="truck_shipping">Truck Shipping</SelectItem>
                  <SelectItem value="railway_shipping">
                    Railway Shipping
                  </SelectItem>
                  <SelectItem value="air_shipping">Air Shipping</SelectItem>
                  <SelectItem value="multimodal_solution">
                    Multimodal Solution
                  </SelectItem>
                </SelectContent>
              </Select>
              {form.formState.errors.service_type && (
                <p className="mt-1 text-sm text-red-600">
                  {form.formState.errors.service_type.message}
                </p>
              )}
            </div>

            {/* Shipment Date */}
            <div className="md:col-span-2">
              <Label htmlFor="shipment_date">Shipment Date</Label>
              <Input
                id="shipment_date"
                type="date"
                {...form.register("shipment_date")}
              />
              {form.formState.errors.shipment_date && (
                <p className="mt-1 text-sm text-red-600">
                  {form.formState.errors.shipment_date.message}
                </p>
              )}
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isUpdating}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isUpdating}>
              {isUpdating ? "Updating..." : "Update Request"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

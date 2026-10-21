"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  ArrowLeft,
  Calendar,
  FileText,
  MapPin,
  Package,
  Save,
  Ship,
  User,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import { useShipment } from "../../context/ShipmentContext";

// Form validation schema (same as original)
const editShipmentSchema = z.object({
  // Basic Information
  origin_port: z.string().min(1, "Origin port is required"),
  destination_port: z.string().min(1, "Destination port is required"),
  shipper: z.string().min(1, "Shipper is required"),
  consignee_number: z.string().min(1, "Consignee number is required"),

  // Cargo Information
  commodity_name: z.string().min(1, "Commodity name is required"),
  cargo_description: z.string().min(1, "Cargo description is required"),
  total_cargo_weight: z.string().min(1, "Total cargo weight is required"),
  cargo_quantity: z.coerce.number().min(1, "Cargo quantity must be at least 1"),
  cargo_weight_measurement: z
    .enum(["Kilograms (kg)", "Pounds (lbs)", "Tons (t)"])
    .optional(),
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

  // Shipment Details
  shipment_type: z.enum(["Import", "Export"]),
  shipment_mode: z.enum([
    "Air Freight",
    "Land Freight",
    "Sea Freight SSL",
    "Sea Freight LCL",
    "Sea Freight FCL",
  ]),
  bl_number: z.string().min(1, "BL number is required"),
  container_number: z.string().min(1, "Container number is required"),

  // Dates and Times
  shipment_start_date: z.string().min(1, "Shipment start date is required"),
  shipment_start_time: z.string().min(1, "Shipment start time is required"),
  estimated_delivery: z.string().min(1, "Estimated delivery date is required"),
  estimated_delivery_time: z
    .string()
    .min(1, "Estimated delivery time is required"),

  // BCO Information
  bco_name: z.string().min(1, "BCO name is required"),
  bco_email: z.string().email("Valid BCO email is required"),

  // Optional Fields
  shipping_line: z.string().optional(),
  vessel_name: z.string().optional(),
  insurance: z.boolean().optional(),
  timezone: z.string().optional(),
});

type EditShipmentForm = z.infer<typeof editShipmentSchema>;

interface ShipmentEditPageProps {
  params: {
    id: string;
  };
}

export default function ShipmentEditPage({ params }: ShipmentEditPageProps) {
  const router = useRouter();
  const {
    currentShipment,
    currentShipmentLoading,
    currentShipmentError,
    fetchShipmentById,
    updateShipment,
    clearCurrentShipment,
  } = useShipment();

  const form = useForm<EditShipmentForm>({
    resolver: zodResolver(editShipmentSchema),
    defaultValues: {
      insurance: false,
      cargo_weight_measurement: "Kilograms (kg)",
      packaging: "Boxes and cartons",
      timezone: "UTC",
    },
  });

  // Fetch shipment data and populate form
  useEffect(() => {
    fetchShipmentById(params.id);

    return () => {
      clearCurrentShipment();
    };
  }, [params.id, fetchShipmentById, clearCurrentShipment]);

  // Update form when shipment data is loaded
  useEffect(() => {
    if (currentShipment) {
      form.reset({
        origin_port: currentShipment.origin_port,
        destination_port: currentShipment.destination_port,
        shipper: currentShipment.shipper,
        consignee_number: currentShipment.consignee_number,
        commodity_name: currentShipment.commodity_name,
        cargo_description: currentShipment.cargo_description,
        total_cargo_weight: currentShipment.total_cargo_weight,
        cargo_quantity: currentShipment.cargo_quantity,
        cargo_weight_measurement:
          currentShipment.cargo_weight_measurement || "Kilograms (kg)",
        packaging: currentShipment.packaging || "Boxes and cartons",
        shipment_type: currentShipment.shipment_type,
        shipment_mode: currentShipment.shipment_mode,
        bl_number: currentShipment.bl_number,
        container_number: currentShipment.container_number,
        shipment_start_date: currentShipment.shipment_start_date,
        shipment_start_time: currentShipment.shipment_start_time,
        estimated_delivery: currentShipment.estimated_delivery,
        estimated_delivery_time: currentShipment.estimated_delivery_time,
        bco_name: currentShipment.bco_name,
        bco_email: currentShipment.bco_email,
        shipping_line: currentShipment.shipping_line || "",
        vessel_name: currentShipment.vessel_name || "",
        insurance: currentShipment.insurance || false,
        timezone: currentShipment.timezone || "UTC",
      });
    }
  }, [currentShipment, form]);

  const onSubmit = async (data: EditShipmentForm) => {
    try {
      const shipmentData = {
        ...data,
        insurance: data.insurance || false,
      };

      const response = await updateShipment(params.id, shipmentData);

      toast.success("Shipment updated successfully!");

      // Redirect to the shipment view page
      router.push(`/ff/shipments/${response.id}`);
    } catch (error: unknown) {
      console.error("Error updating shipment:", error);
      toast.error("Failed to update shipment", {
        description:
          (error instanceof Error ? error.message : undefined) ||
          "Please try again later",
      });
    }
  };

  // Handle loading state
  if (currentShipmentLoading && !currentShipment) {
    return (
      <div className="container mx-auto max-w-6xl px-4 py-6">
        <div className="flex min-h-[400px] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <p className="text-gray-600">Loading shipment details...</p>
          </div>
        </div>
      </div>
    );
  }

  // Handle error state
  if (currentShipmentError && !currentShipment) {
    return (
      <div className="container mx-auto max-w-6xl px-4 py-6">
        <div className="flex min-h-[400px] items-center justify-center">
          <div className="text-center">
            <p className="mb-4 text-red-600">{currentShipmentError}</p>
            <Button onClick={() => router.back()}>Go Back</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-6xl px-4 py-6">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.back()}
            className="flex items-center space-x-2"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Edit Shipment</h1>
            <p className="text-gray-600">
              Update shipment details - {currentShipment?.tracking_id}
            </p>
          </div>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MapPin className="h-5 w-5" />
                <span>Route Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <FormField
                control={form.control}
                name="origin_port"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Origin Port *</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Shanghai Port" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="destination_port"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Destination Port *</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Los Angeles Port" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Party Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <User className="h-5 w-5" />
                <span>Party Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <FormField
                control={form.control}
                name="shipper"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Shipper *</FormLabel>
                    <FormControl>
                      <Input placeholder="Shipper company name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="consignee_number"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Consignee Number *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Consignee reference number"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="bco_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>BCO Name *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Beneficial Cargo Owner name"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="bco_email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>BCO Email *</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="bco@company.com"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Cargo Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Package className="h-5 w-5" />
                <span>Cargo Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="commodity_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Commodity Name *</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Electronics" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="cargo_quantity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cargo Quantity *</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="Number of units"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="total_cargo_weight"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Total Cargo Weight *</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 1000.50" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="cargo_weight_measurement"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Weight Measurement</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select measurement unit" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Kilograms (kg)">
                            Kilograms (kg)
                          </SelectItem>
                          <SelectItem value="Pounds (lbs)">
                            Pounds (lbs)
                          </SelectItem>
                          <SelectItem value="Tons (t)">Tons (t)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="packaging"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel>Packaging Type</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select packaging type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Boxes and cartons">
                            Boxes and cartons
                          </SelectItem>
                          <SelectItem value="Plates & Crates">
                            Plates & Crates
                          </SelectItem>
                          <SelectItem value="Drums and barrels">
                            Drums and barrels
                          </SelectItem>
                          <SelectItem value="Bags and Sacks">
                            Bags and Sacks
                          </SelectItem>
                          <SelectItem value="International Bulk">
                            International Bulk
                          </SelectItem>
                          <SelectItem value="container(IBCs)">
                            Container (IBCs)
                          </SelectItem>
                          <SelectItem value="Tank Container">
                            Tank Container
                          </SelectItem>
                          <SelectItem value="Pallets">Pallets</SelectItem>
                          <SelectItem value="Rolls">Rolls</SelectItem>
                          <SelectItem value="Loose Cargo">
                            Loose Cargo
                          </SelectItem>
                          <SelectItem value="Dunnage">Dunnage</SelectItem>
                          <SelectItem value="Protective Material( bubble wrap, padding)">
                            Protective Material (bubble wrap, padding)
                          </SelectItem>
                          <SelectItem value="Freed cargo">
                            Freed cargo
                          </SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="cargo_description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cargo Description *</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Detailed description of the cargo..."
                        className="min-h-[100px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Shipment Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Ship className="h-5 w-5" />
                <span>Shipment Details</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <FormField
                control={form.control}
                name="shipment_type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Shipment Type *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select shipment type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Import">Import</SelectItem>
                        <SelectItem value="Export">Export</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="shipment_mode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Shipment Mode *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select shipment mode" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Air Freight">Air Freight</SelectItem>
                        <SelectItem value="Land Freight">
                          Land Freight
                        </SelectItem>
                        <SelectItem value="Sea Freight SSL">
                          Sea Freight SSL
                        </SelectItem>
                        <SelectItem value="Sea Freight LCL">
                          Sea Freight LCL
                        </SelectItem>
                        <SelectItem value="Sea Freight FCL">
                          Sea Freight FCL
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="bl_number"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>BL Number *</FormLabel>
                    <FormControl>
                      <Input placeholder="Bill of Lading number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="container_number"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Container Number *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Container reference number"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="shipping_line"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Shipping Line</FormLabel>
                    <FormControl>
                      <Input placeholder="Shipping line company" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="vessel_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Vessel Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Name of the vessel" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Schedule Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Calendar className="h-5 w-5" />
                <span>Schedule Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <FormField
                control={form.control}
                name="shipment_start_date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Shipment Start Date *</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="shipment_start_time"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Shipment Start Time *</FormLabel>
                    <FormControl>
                      <Input type="time" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="estimated_delivery"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Estimated Delivery Date *</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="estimated_delivery_time"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Estimated Delivery Time *</FormLabel>
                    <FormControl>
                      <Input type="time" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="timezone"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Timezone</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., UTC, EST, PST" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Additional Options */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="h-5 w-5" />
                <span>Additional Options</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <FormField
                control={form.control}
                name="insurance"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>Insurance Required</FormLabel>
                      <p className="text-sm text-muted-foreground">
                        Check this if insurance is required for this shipment
                      </p>
                    </div>
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-4 pt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={currentShipmentLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={currentShipmentLoading}
              className="min-w-[120px]"
            >
              {currentShipmentLoading ? (
                <div className="flex items-center space-x-2">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  <span>Updating...</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Save className="h-4 w-4" />
                  <span>Update Shipment</span>
                </div>
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}

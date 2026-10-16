"use client";
import { useState, useRef } from "react";
import { useStableCallback } from "@/hooks/useStableCallback";
import { ChevronRight } from "lucide-react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useRequestById } from "@/hooks/useRequests";

// Import step components
import UploadDocumentsStep, {
  UploadDocumentsInfo,
} from "@/components/ff/shipments/create/steps/UploadDocumentsStep";
import RequestInfoStep, {
  RequestInfo,
} from "@/components/ff/shipments/create/steps/RequestInfoStep";
import CommodityInfoStep, {
  CommodityInfo,
} from "@/components/ff/shipments/create/steps/CommodityInfoStep";
import ShippingInfoStep, {
  ShippingInfo,
} from "@/components/ff/shipments/create/steps/ShippingInfoStep";
import ServiceInfoStep, {
  ServiceInfo,
} from "@/components/ff/shipments/create/steps/ServiceInfoStep";
import FreightForwarderStep, {
  FreightForwarderInfo,
} from "@/components/ff/shipments/create/steps/FreightForwarderStep";

import { useStepContext } from "@/components/shared/StepContext";
import StepHeader from "@/components/shared/StepHeader";
import {
  CreateShipmentData,
  useCreateShipment,
} from "@/app/(dashboard)/ff/shipments/services/shipmentApi";
import type { ShipmentResponse } from "@/app/(dashboard)/ff/shipments/services/shipmentApi";
import { useShipments } from "@/app/(dashboard)/ff/shipments/services/shipmentApi";

// Step configuration for headers
const stepConfig = [
  {
    title: "Additional Options",
    description: "Configure additional shipment options",
  },
  {
    title: "Request Info",
    description: "Provide the route and basic shipment information",
  },
  {
    title: "Commodity Info",
    description: "Share details of the commodity(ies) to be shipped",
  },
  {
    title: "Shipping Info",
    description: "Specify shipping and container details",
  },
  {
    title: "Service Info",
    description: "Set schedule and timing information",
  },
  {
    title: "BCO Information",
    description: "Provide Beneficial Cargo Owner details",
  },
];

// Helper functions to map API values to component state
const mapShipmentType = (
  type: string | undefined | null
): "Import" | "Export" | "" => {
  if (!type) return "";
  const lower = type.toLowerCase();
  if (lower === "import") return "Import";
  if (lower === "export") return "Export";
  return "";
};

const mapShipmentMode = (
  mode: string | undefined | null
): RequestInfo["shipment_mode"] => {
  if (!mode) return "";
  const lower = mode.toLowerCase();
  if (lower.includes("air")) return "Air Freight";
  if (lower.includes("land")) return "Land Freight";
  if (lower.includes("ssl")) return "Sea Freight SSL";
  if (lower.includes("lcl")) return "Sea Freight LCL";
  if (lower.includes("fcl")) return "Sea Freight FCL";
  return "";
};

const mapPackaging = (
  pkg: string | undefined | null
): CommodityInfo["packaging"] => {
  if (!pkg) return "Boxes and cartons";
  const lower = pkg.toLowerCase();
  if (lower.includes("box")) return "Boxes and cartons";
  if (lower.includes("plate") || lower.includes("crate"))
    return "Plates & Crates";
  if (lower.includes("drum") || lower.includes("barrel"))
    return "Drums and barrels";
  if (lower.includes("bag") || lower.includes("sack")) return "Bags and Sacks";
  if (lower.includes("bulk")) return "International Bulk";
  if (lower.includes("ibc")) return "container(IBCs)";
  if (lower.includes("tank")) return "Tank Container";
  if (lower.includes("pallet")) return "Pallets";
  if (lower.includes("roll")) return "Rolls";
  if (lower.includes("loose")) return "Loose Cargo";
  if (lower.includes("dunnage")) return "Dunnage";
  if (lower.includes("protect"))
    return "Protective Material( bubble wrap, padding)";
  if (lower.includes("freed")) return "Freed cargo";
  return "Other";
};

export default function CreateShipmentPage() {
  const router = useRouter();
  const notifyStepValidation0 = useStableCallback((isValid: boolean) =>
    setStepValidation(0, isValid)
  );
  const notifyStepValidation1 = useStableCallback((isValid: boolean) =>
    setStepValidation(1, isValid)
  );
  const notifyStepValidation2 = useStableCallback((isValid: boolean) =>
    setStepValidation(2, isValid)
  );
  const notifyStepValidation3 = useStableCallback((isValid: boolean) =>
    setStepValidation(3, isValid)
  );
  const notifyStepValidation4 = useStableCallback((isValid: boolean) =>
    setStepValidation(4, isValid)
  );
  const notifyStepValidation5 = useStableCallback((isValid: boolean) =>
    setStepValidation(5, isValid)
  );
  const { currentStep, setCurrentStep, setStepValidation, totalSteps } =
    useStepContext();

  // Use TanStack Query mutation for creating shipment
  const createShipmentMutation = useCreateShipment();
  const { data: shipments = [] } = useShipments();
  const [templateDialogOpen, setTemplateDialogOpen] = useState(false);
  const [templateSearch, setTemplateSearch] = useState("");

  // Handle request data population
  const searchParams = useSearchParams();
  const requestId = searchParams.get("requestId");
  const { data: requestData } = useRequestById(requestId || "");
  const hasPopulatedFromRequest = useRef(false);

  useEffect(() => {
    if (requestData && requestId && !hasPopulatedFromRequest.current) {
      // Request Info
      setRequestInfo({
        origin_port: requestData.origin_port || "",
        destination_port: requestData.destination_port || "",
        shipper: requestData.shipper || "",
        consignee_number: requestData.consignee || "",
        shipment_type: mapShipmentType(requestData.shipment_type),
        shipment_mode: mapShipmentMode(requestData.shipment_mode),
      });

      // Commodity Info
      setCommodityInfo({
        commodity_name: requestData.commodity_name || "",
        cargo_description: "",
        total_cargo_weight: requestData.package_weight_gross
          ? String(requestData.package_weight_gross)
          : "",
        cargo_quantity: 1,
        cargo_weight_measurement: "Kilograms (kg)",
        packaging: mapPackaging(requestData.package_type),
      });

      // Shipping Info
      setShippingInfo({
        bl_number: requestData.bl_number || "",
        container_number: requestData.container_numbers || "",
        shipping_line: requestData.shipping_line || "",
        vessel_name: requestData.vessel_name || "",
      });

      // Service Info
      setServiceInfo({
        shipment_start_date: requestData.shipment_date
          ? new Date(requestData.shipment_date).toISOString().split("T")[0]
          : "",
        shipment_start_time: "",
        estimated_delivery: "",
        estimated_delivery_time: "",
        timezone: "UTC",
      });

      // BCO Info
      setFreightForwarderInfo({
        bco_name: requestData.bco_name || "",
        bco_email: requestData.bco_email || "",
      });

      hasPopulatedFromRequest.current = true;

      // Move to next step if we have data
      if (currentStep === 0) {
        setCurrentStep(1);
      }
    }
  }, [requestData, requestId, currentStep, setCurrentStep]);

  // Form data state
  const [uploadDocuments, setUploadDocuments] = useState<UploadDocumentsInfo>({
    insurance: false,
  });

  const [requestInfo, setRequestInfo] = useState<RequestInfo>({
    origin_port: "",
    destination_port: "",
    shipper: "",
    consignee_number: "",
    shipment_type: "",
    shipment_mode: "",
  });

  const [commodityInfo, setCommodityInfo] = useState<CommodityInfo>({
    commodity_name: "",
    cargo_description: "",
    total_cargo_weight: "",
    cargo_quantity: 1,
    cargo_weight_measurement: "Kilograms (kg)",
    packaging: "Boxes and cartons",
  });

  const [shippingInfo, setShippingInfo] = useState<ShippingInfo>({
    bl_number: "",
    container_number: "",
    shipping_line: "",
    vessel_name: "",
  });

  const [serviceInfo, setServiceInfo] = useState<ServiceInfo>({
    shipment_start_date: "",
    shipment_start_time: "",
    estimated_delivery: "",
    estimated_delivery_time: "",
    timezone: "UTC",
  });

  const [freightForwarderInfo, setFreightForwarderInfo] =
    useState<FreightForwarderInfo>({
      bco_name: "",
      bco_email: "",
    });

  // Prefill from existing shipment (used as a template)
  const applyTemplate = (s: ShipmentResponse) => {
    // Request Info
    setRequestInfo({
      origin_port: s.origin_port || "",
      destination_port: s.destination_port || "",
      shipper: s.shipper || "",
      consignee_number: s.consignee_number || "",
      shipment_type: mapShipmentType(s.shipment_type),
      shipment_mode: mapShipmentMode(s.shipment_mode),
    });

    // Commodity Info
    setCommodityInfo({
      commodity_name: s.commodity_name || "",
      cargo_description: s.cargo_description || "",
      total_cargo_weight: s.total_cargo_weight || "",
      cargo_quantity: s.cargo_quantity ?? 1,
      cargo_weight_measurement: (s.cargo_weight_measurement ??
        "Kilograms (kg)") as CommodityInfo["cargo_weight_measurement"],
      packaging: (s.packaging ??
        "Boxes and cartons") as CommodityInfo["packaging"],
    });

    // Shipping Info (blank potentially unique identifiers)
    setShippingInfo({
      bl_number: "",
      container_number: "",
      shipping_line: s.shipping_line || "",
      vessel_name: s.vessel_name || "",
    });

    // Service Info (dates/times are usually unique; keep empty)
    setServiceInfo({
      shipment_start_date: "",
      shipment_start_time: "",
      estimated_delivery: "",
      estimated_delivery_time: "",
      timezone: s.timezone || "UTC",
    });

    // BCO Info
    setFreightForwarderInfo({
      bco_name: s.bco_name || "",
      bco_email: s.bco_email || "",
    });

    // Additional Options
    setUploadDocuments({
      insurance: Boolean(s.insurance),
    });

    // Close dialog and move to next step if currently at step 0
    setTemplateDialogOpen(false);
    if (currentStep === 0) {
      setCurrentStep(1);
    }
  };

  const nextStep = () => {
    if (currentStep < 5) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Helper function to format time from HH:mm to HH:mm:ss
  const formatTimeForBackend = (timeString: string): string => {
    if (!timeString) return "";
    // If time is in HH:mm format, add :00 seconds
    if (timeString.length === 5 && timeString.includes(":")) {
      return `${timeString}:00`;
    }
    return timeString;
  };

  const handleSubmit = async () => {
    const shipmentData: CreateShipmentData = {
      // Request Info
      origin_port: requestInfo.origin_port,
      destination_port: requestInfo.destination_port,
      shipper: requestInfo.shipper,
      consignee_number: requestInfo.consignee_number,
      shipment_type: requestInfo.shipment_type as "Import" | "Export",
      shipment_mode:
        requestInfo.shipment_mode as CreateShipmentData["shipment_mode"],

      // Commodity Info
      commodity_name: commodityInfo.commodity_name,
      cargo_description: commodityInfo.cargo_description,
      total_cargo_weight: commodityInfo.total_cargo_weight,
      cargo_quantity: commodityInfo.cargo_quantity,
      cargo_weight_measurement: commodityInfo.cargo_weight_measurement,
      packaging: commodityInfo.packaging as CreateShipmentData["packaging"],

      // Shipping Info
      bl_number: shippingInfo.bl_number,
      container_number: shippingInfo.container_number,
      shipping_line: shippingInfo.shipping_line,
      vessel_name: shippingInfo.vessel_name,

      // Service Info - Format times properly for backend
      shipment_start_date: serviceInfo.shipment_start_date,
      shipment_start_time: formatTimeForBackend(
        serviceInfo.shipment_start_time
      ),
      estimated_delivery: serviceInfo.estimated_delivery,
      estimated_delivery_time: formatTimeForBackend(
        serviceInfo.estimated_delivery_time
      ),
      timezone: serviceInfo.timezone,

      // BCO Info
      bco_name: freightForwarderInfo.bco_name,
      bco_email: freightForwarderInfo.bco_email,

      // Additional Options
      insurance: uploadDocuments.insurance,
    };

    createShipmentMutation.mutate(shipmentData, {
      onSuccess: response => {
        toast.success("Shipment created successfully!", {
          description: `Tracking ID: ${response.tracking_id}`,
        });
        // Redirect to the shipment view page
        router.push(`/ff/shipments/${response.id}`);
      },
      onError: (error: Error) => {
        const apiMessage = axios.isAxiosError<{ message?: string }>(error)
          ? error.response?.data?.message
          : undefined;
        console.error("Error creating shipment:", error.message, apiMessage);
        toast.error("Failed to create shipment", {
          description: apiMessage || "Please try again later",
        });
      },
    });
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <UploadDocumentsStep
            data={uploadDocuments}
            onDataChange={setUploadDocuments}
            onValidationChange={notifyStepValidation0}
          />
        );
      case 1:
        return (
          <RequestInfoStep
            data={requestInfo}
            onDataChange={setRequestInfo}
            onValidationChange={notifyStepValidation1}
          />
        );
      case 2:
        return (
          <CommodityInfoStep
            data={commodityInfo}
            onDataChange={setCommodityInfo}
            onValidationChange={notifyStepValidation2}
          />
        );
      case 3:
        return (
          <ShippingInfoStep
            data={shippingInfo}
            onDataChange={setShippingInfo}
            onValidationChange={notifyStepValidation3}
          />
        );
      case 4:
        return (
          <ServiceInfoStep
            data={serviceInfo}
            onDataChange={setServiceInfo}
            onValidationChange={notifyStepValidation4}
          />
        );
      case 5:
        return (
          <FreightForwarderStep
            data={freightForwarderInfo}
            onDataChange={setFreightForwarderInfo}
            onValidationChange={notifyStepValidation5}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-4">
      {/* Step Header */}
      <StepHeader
        stepNumber={currentStep + 1}
        totalSteps={totalSteps}
        title={stepConfig[currentStep]?.title || ""}
        description={stepConfig[currentStep]?.description || ""}
      />

      {/* Start from Template */}
      <div className="flex items-center justify-end">
        <Dialog open={templateDialogOpen} onOpenChange={setTemplateDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline">Start from template</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Select a shipment to use as a template</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <Input
                placeholder="Search by tracking ID, shipper, origin or destination"
                value={templateSearch}
                onChange={e => setTemplateSearch(e.target.value)}
              />
              <div className="max-h-80 overflow-y-auto rounded-md border">
                {shipments
                  .filter(s => {
                    const q = templateSearch.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      (s.tracking_id || "").toLowerCase().includes(q) ||
                      s.shipper.toLowerCase().includes(q) ||
                      s.origin_port.toLowerCase().includes(q) ||
                      s.destination_port.toLowerCase().includes(q) ||
                      s.commodity_name.toLowerCase().includes(q)
                    );
                  })
                  .map(s => (
                    <button
                      key={s.id}
                      onClick={() => applyTemplate(s)}
                      className="flex w-full items-center justify-between gap-3 border-b px-4 py-3 text-left hover:bg-muted/50"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-medium">
                          {(s.tracking_id && `#${s.tracking_id} • `) || ""}
                          {s.shipper}
                        </div>
                        <div className="truncate text-sm text-muted-foreground">
                          {s.origin_port} → {s.destination_port} •{" "}
                          {s.commodity_name}
                        </div>
                      </div>
                      <div className="shrink-0 text-xs text-muted-foreground">
                        {s.shipment_type} • {s.shipment_mode}
                      </div>
                    </button>
                  ))}
                {shipments.length === 0 && (
                  <div className="p-4 text-center text-sm text-muted-foreground">
                    No shipments available yet.
                  </div>
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Step Content */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="p-4 lg:p-6">{renderCurrentStep()}</div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={prevStep}
          disabled={currentStep === 0}
          className="px-6 py-2.5"
        >
          Previous
        </Button>

        <div className="flex items-center gap-4">
          {currentStep < 5 && (
            <Button variant="link" className="text-muted-foreground">
              I&apos;ll do this later
            </Button>
          )}

          <Button
            onClick={currentStep === 5 ? handleSubmit : nextStep}
            disabled={currentStep === 5 && createShipmentMutation.isPending}
            className="flex items-center gap-2 rounded-lg bg-primary px-8 py-2.5 font-medium text-white hover:bg-primary/90"
          >
            {currentStep === 5 ? (
              createShipmentMutation.isPending ? (
                "Creating..."
              ) : (
                "Create Shipment"
              )
            ) : (
              <>
                Continue
                <ChevronRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

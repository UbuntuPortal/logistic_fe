"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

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

export default function CreateShipmentPage() {
  const router = useRouter();
  const { currentStep, setCurrentStep, setStepValidation, totalSteps } =
    useStepContext();

  // Use TanStack Query mutation for creating shipment
  const createShipmentMutation = useCreateShipment();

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
      shipment_mode: requestInfo.shipment_mode as any,

      // Commodity Info
      commodity_name: commodityInfo.commodity_name,
      cargo_description: commodityInfo.cargo_description,
      total_cargo_weight: commodityInfo.total_cargo_weight,
      cargo_quantity: commodityInfo.cargo_quantity,
      cargo_weight_measurement: commodityInfo.cargo_weight_measurement,
      packaging: commodityInfo.packaging as any,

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
      onError: (error: any) => {
        console.error("Error creating shipment:", error);
        toast.error("Failed to create shipment", {
          description:
            error.response?.data?.message || "Please try again later",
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
            onValidationChange={isValid => setStepValidation(0, isValid)}
          />
        );
      case 1:
        return (
          <RequestInfoStep
            data={requestInfo}
            onDataChange={setRequestInfo}
            onValidationChange={isValid => setStepValidation(1, isValid)}
          />
        );
      case 2:
        return (
          <CommodityInfoStep
            data={commodityInfo}
            onDataChange={setCommodityInfo}
            onValidationChange={isValid => setStepValidation(2, isValid)}
          />
        );
      case 3:
        return (
          <ShippingInfoStep
            data={shippingInfo}
            onDataChange={setShippingInfo}
            onValidationChange={isValid => setStepValidation(3, isValid)}
          />
        );
      case 4:
        return (
          <ServiceInfoStep
            data={serviceInfo}
            onDataChange={setServiceInfo}
            onValidationChange={isValid => setStepValidation(4, isValid)}
          />
        );
      case 5:
        return (
          <FreightForwarderStep
            data={freightForwarderInfo}
            onDataChange={setFreightForwarderInfo}
            onValidationChange={isValid => setStepValidation(5, isValid)}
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

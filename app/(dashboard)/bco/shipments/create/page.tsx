"use client";

import { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

// Import step components
import FreightForwarderStep, {
  FFSelectionInfo,
} from "@/components/bco/shipments/create/steps/FreightForwarderStep";
import CommodityInfoStep, {
  Commodity,
} from "@/components/bco/shipments/create/steps/CommodityInfoStep";
import ShippingInfoStep, {
  ShippingInfo,
} from "@/components/bco/shipments/create/steps/ShippingInfoStep";
import ServiceInfoStep, {
  ServiceInfo,
} from "@/components/bco/shipments/create/steps/ServiceInfoStep";
import UploadDocumentsStep, {
  SelectedFiles,
} from "@/components/bco/shipments/create/steps/UploadDocumentsStep";
import RequestInfoStep, {
  RequestInfo,
} from "@/components/bco/shipments/create/steps/RequestInfoStep";
import { useStepContext } from "@/components/shared/StepContext";
import StepHeader from "@/components/shared/StepHeader";

// Step configuration for headers
const stepConfig = [
  {
    title: "Upload Document",
    description: "Upload the required documents for your shipment",
  },
  {
    title: "Request Info",
    description: "Provide the specifics of your shipment request",
  },
  {
    title: "Commodity Info",
    description: "Share details of the commodity(ies) to be shipped",
  },
  {
    title: "Shipping Info",
    description: "Specify shipping details",
  },
  {
    title: "Service Info",
    description: "Specify shipping details",
  },
  {
    title: "Freight Forwarder Selection",
    description: "Choose your preferred freight forwarder",
  },
];

export default function NewRequestPage() {
  const router = useRouter();
  const session = useSession();
  const { currentStep, setCurrentStep, setStepValidation, totalSteps } =
    useStepContext();

  // Form data state
  const [selectedFiles, setSelectedFiles] = useState<SelectedFiles>({
    credentialInvoice: null,
    packingList: null,
    billOfLading: null,
  });

  const [requestInfo, setRequestInfo] = useState<RequestInfo>({
    origin_port: "",
    destination_port: "",
    shipper: "",
    consignee: "",
    shipment_type: "",
    shipment_mode: "",
  });

  const [commodities, setCommodities] = useState<Commodity[]>([
    {
      id: "commodity-1",
      type: "",
      weight: "",
      value: "",
      description: "",
    },
  ]);

  const [shippingInfo, setShippingInfo] = useState<ShippingInfo>({
    bl_number: "",
    container_numbers: [],
    container_quantity: "",
    container_size: "",
    container_type: "",
    shipping_line: "",
    vessel_name: "",
  });

  const [serviceInfo, setServiceInfo] = useState<ServiceInfo>({
    requiredServices: [],
    origin: "",
    bcoShipment: "",
    bcoCompanyName: "",
    contactPersonEmail: "",
  });

  const [ffSelection, setFfSelection] = useState<FFSelectionInfo>({
    selectedCountry: "",
    freightForwarder: "",
  });

  // Initialize user's country for FF selection
  useEffect(() => {
    if (session.data?.user?.country && !ffSelection.selectedCountry) {
      setFfSelection(prev => ({
        ...prev,
        selectedCountry: session.data.user.country,
      }));
    }
  }, [session.data?.user?.country, ffSelection.selectedCountry]);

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

  const handleSubmit = async () => {
    try {
      const primaryCommodity = commodities[0] || {
        type: "",
        weight: "0",
        value: "",
        description: "",
      };

      const payload = {
        origin_port: requestInfo.origin_port,
        destination_port: requestInfo.destination_port,
        shipper: requestInfo.shipper,
        consignee: requestInfo.consignee,
        shipment_type: requestInfo.shipment_type,
        shipment_mode: requestInfo.shipment_mode,
        shipment_date: new Date().toISOString().split("T")[0],
        commodity_name: primaryCommodity.description,
        package_type: primaryCommodity.type,
        package_weight_net: Number.parseFloat(primaryCommodity.weight) || 0,
        package_weight_gross: Number.parseFloat(primaryCommodity.weight) || 0,
        cargo_value: primaryCommodity.value,
        bl_number: shippingInfo.bl_number,
        container_numbers: shippingInfo.container_numbers.join(", "),
        shipping_line: shippingInfo.shipping_line,
        vessel_name: shippingInfo.vessel_name,
        service_type: serviceInfo.requiredServices.join(", "),
        bco_type: serviceInfo.bcoShipment,
        freight_forwarders_ids: [ffSelection.freightForwarder],
        selected_country: ffSelection.selectedCountry,
      };

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_REQUEST_BACKEND_API_URL}/api/create/`,
        {
          method: "POST",
          body: JSON.stringify(payload),
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.data?.user?.accessToken}`,
          },
        }
      );

      if (response.ok) {
        const result = await response.json();
        toast("Request submitted successfully!", {
          description: "Your shipment request has been created.",
          duration: 3000,
        });
        console.log("Submission successful:", result);
        router.push("/requests");
      } else {
        console.error("Submission failed:", response.statusText);
        toast.error("Failed to submit request", {
          description: "Please try again later.",
        });
      }
    } catch (error) {
      console.error("Error in handleSubmit:", error);
      toast.error("An error occurred", {
        description: "Please try again later.",
      });
    }
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <UploadDocumentsStep
            data={selectedFiles}
            onDataChange={setSelectedFiles}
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
            data={commodities}
            onDataChange={setCommodities}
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
            data={ffSelection}
            onDataChange={setFfSelection}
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
            className="flex items-center gap-2 rounded-lg bg-primary px-8 py-2.5 font-medium text-white hover:bg-primary/90"
          >
            {currentStep === 5 ? (
              "Update Shipment"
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

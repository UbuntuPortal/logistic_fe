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
} from "@/components/bco/rfqs/create/steps/FreightForwarderStep";
import CommodityInfoStep, {
  Commodity,
} from "@/components/bco/rfqs/create/steps/CommodityInfoStep";
import ShippingInfoStep, {
  ShippingInfo,
} from "@/components/bco/rfqs/create/steps/ShippingInfoStep";
import ServiceInfoStep, {
  ServiceInfo,
} from "@/components/bco/rfqs/create/steps/ServiceInfoStep";
import UploadDocumentsStep, {
  SelectedFiles,
} from "@/components/bco/rfqs/create/steps/UploadDocumentsStep";
import RequestInfoStep, {
  RequestInfo,
} from "@/components/bco/rfqs/create/steps/RequestInfoStep";
import { useStepContext } from "@/components/shared/StepContext";
import StepHeader from "@/components/shared/StepHeader";

// Step configuration for headers
const allSteps = [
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

// Initial flow - only upload step visible
const initialSteps = [
  {
    title: "Upload Document",
    description: "Upload documents or choose manual entry to proceed",
  },
];

// Shortened flow when files are uploaded (Upload + FF Selection)
const shortSteps = [
  {
    title: "Upload Document",
    description: "Upload the required documents for your shipment",
  },
  {
    title: "Freight Forwarder Selection",
    description: "Choose your preferred freight forwarder",
  },
];

export default function NewRequestPage() {
  const router = useRouter();
  const session = useSession();
  const {
    currentStep,
    setCurrentStep,
    setStepValidation,
    setHasUploadedFiles,
    setIsManualFlow,
  } = useStepContext();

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
    freightForwarders: [],
  });

  // Track if user chose manual input
  const [forceManualFlow, setForceManualFlow] = useState(false);

  // Determine which step configuration to use
  const getStepConfig = () => {
    // If no files uploaded and not in manual flow, show only initial step
    if (!hasUploadedDocuments() && !forceManualFlow) {
      return initialSteps;
    }
    // If files uploaded and not in manual flow, show short flow
    if (hasUploadedDocuments() && !forceManualFlow) {
      return shortSteps;
    }
    // Otherwise show all steps (manual flow)
    return allSteps;
  };

  // Get current step display number based on flow type
  const getCurrentStepDisplay = () => {
    // Initial flow (only upload visible)
    if (!hasUploadedDocuments() && !forceManualFlow) {
      return 1;
    }

    // Short flow (files uploaded): step 0 = 1, step 5 = 2
    if (hasUploadedDocuments() && !forceManualFlow) {
      return currentStep === 0 ? 1 : 2;
    }

    // Full manual flow: step number + 1
    return currentStep + 1;
  };

  // Get total steps for current flow
  const getTotalSteps = () => {
    return getStepConfig().length;
  };

  // Initialize user's country for FF selection
  useEffect(() => {
    if (session.data?.user?.country && !ffSelection.selectedCountry) {
      setFfSelection(prev => ({
        ...prev,
        selectedCountry: session.data.user.country,
      }));
    }
  }, [session.data?.user?.country, ffSelection.selectedCountry]);

  // Sync flow state with context
  useEffect(() => {
    setHasUploadedFiles(hasUploadedDocuments());
  }, [selectedFiles, setHasUploadedFiles]);

  useEffect(() => {
    setIsManualFlow(forceManualFlow);
  }, [forceManualFlow, setIsManualFlow]);

  // Reset manual flow when no files are present
  useEffect(() => {
    if (!hasUploadedDocuments()) {
      setForceManualFlow(false);
    }
  }, [selectedFiles]);

  // Check if any documents are uploaded
  const hasUploadedDocuments = () => {
    return (
      selectedFiles.credentialInvoice !== null ||
      selectedFiles.packingList !== null ||
      selectedFiles.billOfLading !== null
    );
  };

  const nextStep = () => {
    if (currentStep < 5) {
      // If we're on step 0 (upload) and have documents and not forcing manual flow
      if (currentStep === 0 && hasUploadedDocuments() && !forceManualFlow) {
        // Skip directly to FF selection (step 5)
        setCurrentStep(5);
      } else {
        // Normal progression
        setCurrentStep(currentStep + 1);
      }
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      // If we're on FF selection (step 5) and we skipped here from upload (step 0)
      if (currentStep === 5 && hasUploadedDocuments() && !forceManualFlow) {
        // Go back to upload step (step 0)
        setCurrentStep(0);
      } else {
        // Normal back progression
        setCurrentStep(currentStep - 1);
      }
    }
  };

  // Handle manual input flow
  const handleManualInput = () => {
    setForceManualFlow(true);
    setCurrentStep(1); // Go to Request Info step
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
        freight_forwarders_ids: ffSelection.freightForwarders,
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
            onManualInput={handleManualInput}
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
        stepNumber={getCurrentStepDisplay()}
        totalSteps={getTotalSteps()}
        title={getStepConfig()[getCurrentStepDisplay() - 1]?.title || ""}
        description={
          getStepConfig()[getCurrentStepDisplay() - 1]?.description || ""
        }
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
          {currentStep < 5 && (hasUploadedDocuments() || forceManualFlow) && (
            <Button variant="link" className="text-muted-foreground">
              I&apos;ll do this later
            </Button>
          )}

          {/* Only show continue button if user made a choice or is past step 0 */}
          {(hasUploadedDocuments() || forceManualFlow || currentStep > 0) && (
            <Button
              onClick={currentStep === 5 ? handleSubmit : nextStep}
              className="flex items-center gap-2 rounded-lg bg-primary px-8 py-2.5 font-medium text-white hover:bg-primary/90"
            >
              {currentStep === 5 ? (
                "Submit Request"
              ) : currentStep === 0 &&
                hasUploadedDocuments() &&
                !forceManualFlow ? (
                // keep same for now continue text for now
                <>
                  Continue
                  <ChevronRight className="h-4 w-4" />
                </>
              ) : (
                <>
                  Continue
                  <ChevronRight className="h-4 w-4" />
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

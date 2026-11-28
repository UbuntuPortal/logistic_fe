"use client";

import { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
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

  // Templates (localStorage-backed)
  type BcoRequestTemplate = {
    id: string;
    name: string;
    createdAt: string;
    requestInfo: RequestInfo;
    primaryCommodity: Commodity;
    shippingInfo: ShippingInfo;
    serviceInfo: ServiceInfo;
  };

  const [templates, setTemplates] = useState<BcoRequestTemplate[]>([]);
  const [templateDialogOpen, setTemplateDialogOpen] = useState(false);
  const [templateSearch, setTemplateSearch] = useState("");
  const [newTemplateName, setNewTemplateName] = useState("");

  const loadTemplates = () => {
    try {
      const raw = localStorage.getItem("bcoRequestTemplates");
      if (raw) {
        setTemplates(JSON.parse(raw));
      }
    } catch {
      // ignore
    }
  };

  const saveTemplates = (items: BcoRequestTemplate[]) => {
    setTemplates(items);
    try {
      localStorage.setItem("bcoRequestTemplates", JSON.stringify(items));
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadTemplates();
  }, []);

  const saveCurrentAsTemplate = () => {
    const name = newTemplateName.trim();
    if (!name) {
      toast.error("Please provide a template name");
      return;
    }
    const primaryCommodity = commodities[0] || {
      id: "commodity-1",
      type: "",
      weight: "",
      value: "",
      description: "",
    };
    const tpl: BcoRequestTemplate = {
      id: crypto.randomUUID(),
      name,
      createdAt: new Date().toISOString(),
      requestInfo: { ...requestInfo },
      primaryCommodity: { ...primaryCommodity },
      shippingInfo: { ...shippingInfo },
      serviceInfo: { ...serviceInfo },
    };
    const updated = [tpl, ...templates];
    saveTemplates(updated);
    toast.success("Template saved");
    setNewTemplateName("");
  };

  const deleteTemplate = (id: string) => {
    const updated = templates.filter(t => t.id !== id);
    saveTemplates(updated);
    toast.success("Template deleted");
  };

  const applyTemplate = (tpl: BcoRequestTemplate) => {
    // Apply Request Info
    setRequestInfo({ ...tpl.requestInfo });

    // Apply primary commodity into first slot
    setCommodities(prev => {
      const next = [...prev];
      const primary = { ...tpl.primaryCommodity };
      if (next.length === 0) {
        next.push({ ...primary, id: "commodity-1" });
      } else {
        next[0] = { ...primary, id: next[0].id || "commodity-1" };
      }
      return next;
    });

    // Shipping info
    setShippingInfo({
      ...tpl.shippingInfo,
      // Container numbers often vary; keep as is from template
    });

    // Service info
    setServiceInfo({ ...tpl.serviceInfo });

    // Switch to manual flow if starting from upload step
    if (currentStep === 0) {
      setForceManualFlow(true);
      setCurrentStep(1);
    }

    setTemplateDialogOpen(false);
    toast.success("Template applied");
  };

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
    const uploaded =
      selectedFiles.credentialInvoice !== null ||
      selectedFiles.packingList !== null ||
      selectedFiles.billOfLading !== null;
    setHasUploadedFiles(uploaded);
  }, [selectedFiles, setHasUploadedFiles]);

  useEffect(() => {
    setIsManualFlow(forceManualFlow);
  }, [forceManualFlow, setIsManualFlow]);

  // Reset manual flow when no files are present
  useEffect(() => {
    const uploaded =
      selectedFiles.credentialInvoice !== null ||
      selectedFiles.packingList !== null ||
      selectedFiles.billOfLading !== null;
    if (!uploaded) {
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

      {/* Templates Toolbar */}
      <div className="flex flex-col items-stretch justify-between gap-2 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <Dialog
            open={templateDialogOpen}
            onOpenChange={setTemplateDialogOpen}
          >
            <DialogTrigger asChild>
              <Button variant="outline">Start from template</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Use a saved template</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <Input
                  placeholder="Search templates by name, origin, destination, shipper"
                  value={templateSearch}
                  onChange={e => setTemplateSearch(e.target.value)}
                />
                <div className="max-h-80 overflow-y-auto rounded-md border">
                  {templates
                    .filter(tpl => {
                      const q = templateSearch.trim().toLowerCase();
                      if (!q) return true;
                      const r = tpl.requestInfo;
                      return (
                        tpl.name.toLowerCase().includes(q) ||
                        r.shipper.toLowerCase().includes(q) ||
                        r.origin_port.toLowerCase().includes(q) ||
                        r.destination_port.toLowerCase().includes(q)
                      );
                    })
                    .map(tpl => (
                      <div
                        key={tpl.id}
                        className="flex items-center justify-between gap-3 border-b px-4 py-3"
                      >
                        <button
                          onClick={() => applyTemplate(tpl)}
                          className="min-w-0 flex-1 text-left hover:underline"
                        >
                          <div className="truncate font-medium">{tpl.name}</div>
                          <div className="truncate text-sm text-muted-foreground">
                            {tpl.requestInfo.origin_port} →{" "}
                            {tpl.requestInfo.destination_port} •{" "}
                            {tpl.requestInfo.shipment_type} •{" "}
                            {tpl.requestInfo.shipment_mode}
                          </div>
                        </button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteTemplate(tpl.id)}
                          className="text-red-600"
                        >
                          Delete
                        </Button>
                      </div>
                    ))}
                  {templates.length === 0 && (
                    <div className="p-4 text-center text-sm text-muted-foreground">
                      No templates yet. Use &quot;Save template&quot; to create
                      one.
                    </div>
                  )}
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex items-center gap-2">
          <Input
            placeholder="Template name"
            value={newTemplateName}
            onChange={e => setNewTemplateName(e.target.value)}
            className="w-56"
          />
          <Button variant="secondary" onClick={saveCurrentAsTemplate}>
            Save template
          </Button>
        </div>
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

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
import { uploadToCloudinary } from "@/lib/cloudinary";
import {
  requestInfoSchema,
  commodityInfoSchema,
  shippingInfoSchema,
  serviceInfoSchema,
  freightForwarderSchema,
} from "@/lib/validations/bco-request";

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
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import type { CreateRequestPayload } from "@/lib/api/types";

// The form collects these as free-form strings before the backend validates them
type CreateRequestFormPayload = Omit<
  CreateRequestPayload,
  "shipment_type" | "shipment_mode" | "service_type" | "bco_type" | "bco_name"
> & {
  selected_country: string;
  bco_name?: string | null;
  bco_email?: string | null;
  shipment_type?: string;
  shipment_mode?: string;
  service_type?: string;
  bco_type?: string;
};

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
  const { currentStep, setCurrentStep, setHasUploadedFiles, setIsManualFlow } =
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
    shipment_mode: "", // This will be set to proper enum values when user selects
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
  const [isSubmitting, setIsSUbmitting] = useState(false);
  const [templateSearch, setTemplateSearch] = useState("");
  const [newTemplateName, setNewTemplateName] = useState("");
  const queryClient = useQueryClient();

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
  // What is it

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
  // Check if all three required documents are uploaded (FLOW 1)
  const hasUploadedDocuments = () => {
    return (
      selectedFiles.credentialInvoice !== null &&
      selectedFiles.packingList !== null &&
      selectedFiles.billOfLading !== null
    );
  };

  // Validation functions using Zod
  const validateStep = (stepNumber: number): boolean => {
    try {
      switch (stepNumber) {
        case 0: // Upload step - always valid
          return true;
        case 1: // Request Info
          requestInfoSchema.parse(requestInfo);
          return true;
        case 2: // Commodity Info
          commodityInfoSchema.parse({ commodities });
          return true;
        case 3: // Shipping Info
          shippingInfoSchema.parse(shippingInfo);
          return true;
        case 4: // Service Info
          serviceInfoSchema.parse(serviceInfo);
          return true;
        case 5: // Freight Forwarder
          freightForwarderSchema.parse(ffSelection);
          return true;
        default:
          return false;
      }
    } catch {
      return false;
    }
  };

  // Check if current step has required fields validated using Zod
  const isCurrentStepValid = (): boolean => {
    if (!forceManualFlow && hasUploadedDocuments()) {
      // Document flow - only validate FF selection
      return currentStep !== 5 || validateStep(5);
    }

    // Manual flow - allow progression from step 0, strict validation for other steps
    if (currentStep === 0) {
      return true; // Always allow proceeding from upload step
    }

    // For manual flow steps 1-5, use Zod validation but be more lenient for incomplete forms
    return validateStep(currentStep);
  };

  const nextStep = () => {
    // Validate current step before proceeding
    if (!isCurrentStepValid()) {
      toast.error("Please complete all required fields before continuing.");
      return;
    }

    if (currentStep < 5) {
      // FLOW 1: Document upload flow - skip to FF selection
      if (currentStep === 0 && hasUploadedDocuments() && !forceManualFlow) {
        setCurrentStep(5);
      } else {
        // FLOW 2: Manual flow - proceed step by step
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
    setIsSUbmitting(true);
    try {
      // Validate freight forwarder selection for both flows
      if (!ffSelection.freightForwarders.length) {
        toast.error("Please select at least one freight forwarder.");
        return;
      }

      let payload: CreateRequestFormPayload = {
        freight_forwarders_ids: ffSelection.freightForwarders,
        selected_country: ffSelection.selectedCountry,
      };

      // FLOW 1: Document Upload Flow
      if (hasUploadedDocuments() && !forceManualFlow) {
        toast("Uploading documents to Cloudinary...", {
          description: "Please wait while we process your documents.",
        });

        try {
          // Upload all three documents to Cloudinary
          const [invoiceUrl, packingListUrl, billOfLadingUrl] =
            await Promise.all([
              uploadToCloudinary(
                selectedFiles.credentialInvoice!,
                "documents/invoices"
              ),
              uploadToCloudinary(
                selectedFiles.packingList!,
                "documents/packing-lists"
              ),
              uploadToCloudinary(
                selectedFiles.billOfLading!,
                "documents/bills-of-lading"
              ),
            ]);

          // Document flow payload
          payload = {
            ...payload,
            credential_invoice: invoiceUrl,
            packing_list: packingListUrl,
            bill_of_landing: billOfLadingUrl,
            bco_name: session.data?.user.username,
            bco_email: session.data?.user.email,
          };
        } catch (uploadError) {
          console.error("Cloudinary upload failed:", uploadError);
          toast.error("Failed to upload documents. Please try again.");
          return;
        }
      }
      // FLOW 2: Manual Entry Flow
      else if (forceManualFlow) {
        // Validate all manual form data using Zod
        if (
          !validateStep(1) ||
          !validateStep(2) ||
          !validateStep(3) ||
          !validateStep(4)
        ) {
          toast.error("Please complete all required fields before submitting.");
          return;
        }

        const primaryCommodity = commodities[0] || {
          type: "",
          weight: "0",
          value: "",
          description: "",
        };

        // Manual flow payload
        payload = {
          ...payload,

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
          service_type: serviceInfo.requiredServices[0] || "",
          bco_type: serviceInfo.bcoShipment,
          bco_name: session.data?.user.username,
          bco_email: session.data?.user.email,
        };

        console.log("This is the BCO Name:", payload.bco_name);
      } else {
        toast.error(
          "Invalid submission flow. Please restart the request process."
        );
        return;
      }

      // Submit request to backend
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
        // const result = await response.json();
        toast("Request submitted successfully!", {
          description: `Your ${hasUploadedDocuments() && !forceManualFlow ? "document-based" : "manual"} request has been created.`,
          duration: 3000,
        });
        queryClient.invalidateQueries({ queryKey: ["requests"] });
        // console.log("Submission successful:", result);
        router.push("/bco/requests");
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
    } finally {
      setIsSUbmitting(false);
    }
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <UploadDocumentsStep
            data={selectedFiles}
            onDataChange={setSelectedFiles}
            onManualInput={handleManualInput}
          />
        );
      case 1:
        return (
          <RequestInfoStep data={requestInfo} onDataChange={setRequestInfo} />
        );
      case 2:
        return (
          <CommodityInfoStep data={commodities} onDataChange={setCommodities} />
        );
      case 3:
        return (
          <ShippingInfoStep
            data={shippingInfo}
            onDataChange={setShippingInfo}
          />
        );
      case 4:
        return (
          <ServiceInfoStep data={serviceInfo} onDataChange={setServiceInfo} />
        );
      case 5:
        return (
          <FreightForwarderStep
            data={ffSelection}
            onDataChange={setFfSelection}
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
              disabled={
                (currentStep > 0 && currentStep < 5 && !isCurrentStepValid()) ||
                isSubmitting
              }
              className={`flex items-center gap-2 rounded-lg px-8 py-2.5 font-medium ${
                currentStep > 0 && currentStep < 5 && !isCurrentStepValid()
                  ? "cursor-not-allowed bg-gray-300 text-gray-500"
                  : "bg-primary text-white hover:bg-primary/90"
              }`}
            >
              {currentStep === 5 ? (
                "Submit Request"
              ) : currentStep === 0 &&
                hasUploadedDocuments() &&
                !forceManualFlow ? (
                <>
                  Continue to Freight Forwarders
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

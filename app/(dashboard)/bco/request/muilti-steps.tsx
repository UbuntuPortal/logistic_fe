"use client";

import { useState, useEffect } from "react";
import axios, { AxiosError } from "axios";
import { z } from "zod";
import {
  Check,
  ChevronRight,
  FileText,
  X,
  PlusCircle,
  Trash2,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useRequestStore } from "@/stores/requestStore";
import { RequestResponse } from "@/types/requests";
import { getSession, signIn } from "next-auth/react";

// --- Types and Helper Components ---

type Commodity = {
  id: string;
  type: string;
  weight: string;
  value: string;
  description: string;
};

type FileUploadFieldProps = {
  label: string;
  value: File | null;
  onChange: (file: File | null) => void;
  error?: string;
  disabled?: boolean;
};

const FileUploadField = ({
  label,
  onChange,
  error,
  disabled,
}: FileUploadFieldProps) => {
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files ? event.target.files[0] : null;
    onChange(file);
  };

  return (
    <div className="grid gap-2">
      <Label htmlFor={label.replace(" ", "-").toLowerCase()}>{label}</Label>
      <Input
        id={label.replace(" ", "-").toLowerCase()}
        type="file"
        className={cn("text-sm", error && "border-red-500")}
        onChange={handleFileChange}
        disabled={disabled}
      />
      {error && <p className="text-sm font-medium text-red-500">{error}</p>}
    </div>
  );
};

type CommoditySectionProps = {
  commodities: Commodity[];
  setCommodities: React.Dispatch<React.SetStateAction<Commodity[]>>;
};

const CommoditySection = ({
  commodities,
  setCommodities,
}: CommoditySectionProps) => {
  const addCommodity = () => {
    setCommodities([
      ...commodities,
      {
        id: `commodity-${Date.now()}`,
        type: "",
        weight: "",
        value: "",
        description: "",
      },
    ]);
  };

  const removeCommodity = (id: string) => {
    setCommodities(commodities.filter((c) => c.id !== id));
  };

  const handleCommodityChange = (
    id: string,
    field: keyof Omit<Commodity, "id">,
    value: string
  ) => {
    setCommodities(
      commodities.map((c) => (c.id === id ? { ...c, [field]: value } : c))
    );
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium">Commodity Information</h3>
      {commodities.map((commodity, index) => (
        <div
          key={commodity.id}
          className="p-4 border rounded-md space-y-4 relative"
        >
          {commodities.length > 1 && (
            <Button
              variant="ghost"
              size="sm"
              className="absolute top-2 right-2 h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
              onClick={() => removeCommodity(commodity.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor={`commodity-type-${index}`}>Commodity Type</Label>
              <Input
                id={`commodity-type-${index}`}
                placeholder="e.g., Electronics"
                value={commodity.type}
                onChange={(e) =>
                  handleCommodityChange(commodity.id, "type", e.target.value)
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor={`commodity-weight-${index}`}>
                Total Weight (kg)
              </Label>
              <Input
                id={`commodity-weight-${index}`}
                placeholder="e.g., 1200"
                value={commodity.weight}
                onChange={(e) =>
                  handleCommodityChange(commodity.id, "weight", e.target.value)
                }
              />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor={`commodity-value-${index}`}>
              Total Value (USD)
            </Label>
            <Input
              id={`commodity-value-${index}`}
              placeholder="e.g., 50000"
              value={commodity.value}
              onChange={(e) =>
                handleCommodityChange(commodity.id, "value", e.target.value)
              }
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor={`commodity-description-${index}`}>
              Description
            </Label>
            <Textarea
              id={`commodity-description-${index}`}
              placeholder="Brief description of the goods"
              value={commodity.description}
              onChange={(e) =>
                handleCommodityChange(
                  commodity.id,
                  "description",
                  e.target.value
                )
              }
            />
          </div>
        </div>
      ))}
      <Button
        variant="outline"
        size="sm"
        onClick={addCommodity}
        className="flex items-center gap-2"
      >
        <PlusCircle className="h-4 w-4" />
        Add another commodity
      </Button>
    </div>
  );
};

const steps = [
  { id: "upload", title: "Upload Docs" },
  { id: "request", title: "Request Info" },
  { id: "commodity", title: "Commodity Info" },
  { id: "shipping", title: "Shipping Info" },
  { id: "service", title: "Service Info" },
];

// --- Form Data and Schema Definitions ---

type SelectedFiles = {
  credentialInvoice: File | null;
  packingList: File | null;
  billOfLading: File | null;
};

// --- NEW: Type for Request Information Step ---
type RequestInfoData = {
  originPort: string;
  destinationPort: string;
  shipper: string;
  consignee: string;
  shipmentType: string;
  shipmentMode: string;
};

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ACCEPTED_FILE_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/png",
];

const fileUploadSchema = z.object({
  credentialInvoice: z
    .instanceof(File, { message: "Credential Invoice is required." })
    .refine((file) => file.size <= MAX_FILE_SIZE, "Max file size is 10MB.")
    .refine(
      (file) => ACCEPTED_FILE_TYPES.includes(file.type),
      "Unsupported file format. Please use PDF, DOC, DOCX, JPG, or PNG."
    ),
  packingList: z
    .instanceof(File, { message: "Packing List is required." })
    .refine((file) => file.size <= MAX_FILE_SIZE, "Max file size is 10MB.")
    .refine(
      (file) => ACCEPTED_FILE_TYPES.includes(file.type),
      "Unsupported file format. Please use PDF, DOC, DOCX, JPG, or PNG."
    ),
  billOfLading: z
    .instanceof(File, { message: "Bill of Lading is required." })
    .refine((file) => file.size <= MAX_FILE_SIZE, "Max file size is 10MB.")
    .refine(
      (file) => ACCEPTED_FILE_TYPES.includes(file.type),
      "Unsupported file format. Please use PDF, DOC, DOCX, JPG, or PNG."
    ),
});

// --- NEW: Zod schema for Request Information Step ---
const requestInfoSchema = z.object({
  originPort: z.string().min(1, "Origin Port is required."),
  destinationPort: z.string().min(1, "Destination Port is required."),
  shipper: z.string().min(1, "Shipper is required."),
  consignee: z.string().min(1, "Consignee is required."),
  shipmentType: z.string().min(1, "Shipment Type is required."),
  shipmentMode: z.string().min(1, "Shipment Mode is required."),
});

type FileUploadErrors = z.inferFormattedError<typeof fileUploadSchema>;
// --- NEW: Error type for Request Information Step ---
type RequestInfoErrors = z.inferFormattedError<typeof requestInfoSchema>;

export default function MultiStepDialog() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [requestId, setRequestId] = useState<string | null>(null);
  const [isCreatingRequest, setIsCreatingRequest] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const [selectedFiles, setSelectedFiles] = useState<SelectedFiles>({
    credentialInvoice: null,
    packingList: null,
    billOfLading: null,
  });

  // --- NEW: State for Request Information data ---
  const [requestInfo, setRequestInfo] = useState<RequestInfoData>({
    originPort: "",
    destinationPort: "",
    shipper: "",
    consignee: "",
    shipmentType: "",
    shipmentMode: "",
  });

  const [fileErrors, setFileErrors] = useState<FileUploadErrors | null>(null);
  // --- NEW: State for Request Information errors ---
  const [requestInfoErrors, setRequestInfoErrors] =
    useState<RequestInfoErrors | null>(null);

  const [commodities, setCommodities] = useState<Commodity[]>([
    {
      id: "commodity-1",
      type: "",
      weight: "",
      value: "",
      description: "",
    },
  ]);
  const [hasSelectedFiles, setHasSelectedFiles] = useState(false);

  useEffect(() => {
    const hasFiles =
      selectedFiles.credentialInvoice !== null ||
      selectedFiles.packingList !== null ||
      selectedFiles.billOfLading !== null;
    setHasSelectedFiles(hasFiles);
  }, [selectedFiles]);

  const setRequestData = useRequestStore((state) => state.setRequestData);

  const handleCreateRequest = async () => {
    console.log("--- Initiating 'Create Request' sequence ---");
    setIsCreatingRequest(true);
    try {
      console.log("Attempting to get session...");
      const session = await getSession();
      const token = session?.user.accessToken;

      if (!token) {
        console.warn("No session token found. Redirecting to sign-in page...");
        await signIn();
        return;
      }

      console.log("Session token found. (For debugging):", token);
      console.log(
        "Sending POST request to /api/create/ to create a new shipment..."
      );

      const response = await axios.post<RequestResponse>(
        "https://request-service-4jey.onrender.com/api/create/",
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const { id, status } = response.data;
      console.log("✅ Request created successfully. Server responded with:");
      console.log("   - Request ID:", id);
      console.log("   - Status:", status);

      setRequestData(id, status);
      setRequestId(id);
      setIsDialogOpen(true);
      console.log("Dialog is now open.");
    } catch (err) {
      const error = err as AxiosError;
      console.error("❌ An error occurred during request creation.");
      if (error.response) {
        console.error("   - Status:", error.response.status);
        console.error("   - Data:", error.response.data);
      } else {
        console.error("   - Message:", error.message);
      }

      if (error.response?.status === 401) {
        console.warn(
          "Authorization failed (401). Token might be invalid or expired. Redirecting to sign-in."
        );
        await signIn();
      }
      if (error.response?.status === 403) {
        console.warn(
          "Authorization failed (401). Token might be invalid or expired. Redirecting to sign-in."
        );
        await signIn();
      }
    } finally {
      console.log("--- 'Create Request' sequence finished ---");
      setIsCreatingRequest(false);
    }
    // await signIn();
  };

  const handleSubmitRequest = () => {
    console.log(`Submitting all data for request ID: ${requestId}`);
    console.log("Final data includes:", {
      selectedFiles,
      requestInfo, // --- UPDATED: Include request info in final log
      commodities,
    });
    setIsDialogOpen(false);
    setCurrentStep(0);
    setRequestId(null);
  };

  const handleSingleFileChange = (
    fileType: keyof SelectedFiles,
    file: File | null
  ) => {
    setSelectedFiles((prev) => ({
      ...prev,
      [fileType]: file,
    }));
    if (fileErrors && fileErrors[fileType]) {
      setFileErrors((prev) => {
        const newErrors = { ...prev };
        if (newErrors) delete (newErrors as any)[fileType];
        return newErrors as FileUploadErrors;
      });
    }
  };

  // --- NEW: Handler for Request Information form changes ---
  const handleRequestInfoChange = (
    field: keyof RequestInfoData,
    value: string
  ) => {
    setRequestInfo((prev) => ({ ...prev, [field]: value }));
    if (requestInfoErrors && requestInfoErrors[field]) {
      setRequestInfoErrors((prev) => {
        const newErrors = { ...prev };
        if (newErrors) delete (newErrors as any)[field];
        return newErrors as RequestInfoErrors;
      });
    }
  };

  const removeFile = (fileType: keyof SelectedFiles) => {
    setSelectedFiles((prev) => ({
      ...prev,
      [fileType]: null,
    }));
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const nextStep = async () => {
    if (currentStep === 0) {
      console.log("--- Initiating 'Upload Documents' (Step 1) ---");
      const validationResult = fileUploadSchema.safeParse(selectedFiles);

      console.log("Performing Zod validation on selected files...");
      if (!validationResult.success) {
        console.warn("Validation failed:", validationResult.error.format());
        setFileErrors(validationResult.error.format());
        return;
      }

      console.log("✅ Zod validation successful.");
      setFileErrors(null);

      setIsUploading(true);
      try {
        console.log("Attempting to get session for document upload...");
        const session = await getSession();
        const token = session?.user.accessToken;
        if (!token) {
          console.warn("No session token. Redirecting to sign-in.");
          await signIn();
          setIsUploading(false);
          return;
        }

        console.log("Session token found for upload.");

        if (!requestId) {
          console.error(
            "CRITICAL: No request ID found. Cannot upload documents."
          );
          setIsUploading(false);
          return;
        }

        console.log("Creating FormData object for file upload...");
        const formData = new FormData();

        if (selectedFiles.credentialInvoice) {
          formData.append(
            "credential_invoice",
            selectedFiles.credentialInvoice
          );
        }
        if (selectedFiles.packingList) {
          formData.append("packing_list", selectedFiles.packingList);
        }
        if (selectedFiles.billOfLading) {
          formData.append("bill_of_landing", selectedFiles.billOfLading);
        }

        const endpoint = `https://request-service-4jey.onrender.com/api/request/${requestId}/documents/`;

        console.log(
          `Sending PUT request with FormData to endpoint: ${endpoint}`
        );
        for (const key of formData.keys()) {
          console.log(`   - Appended key: ${key}`);
        }
        console.log(
          "Authorization token being used (first 15 chars for debug):",
          `Bearer ${token.substring(0, 15)}...`
        );

        const response = await axios.put(endpoint, formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        });

        console.log(
          "✅ Documents uploaded successfully. Server responded with:",
          response.data
        );
        console.log("Moving to the next step.");
        setCurrentStep(currentStep + 1);
      } catch (err) {
        const error = err as AxiosError;
        console.error("❌ An error occurred during document upload.");
        if (error.response) {
          console.error("   - Status:", error.response.status);
          console.error("   - Data:", error.response.data);
        } else {
          console.error("   - Message:", error.message);
        }

        if (error.response?.status === 401) {
          console.warn("Authorization failed (401). Redirecting to sign-in.");
          await signIn();
        }
      } finally {
        console.log("--- 'Upload Documents' sequence finished ---");
        setIsUploading(false);
      }
      return;
    }

    // --- NEW: Validation for Step 2 (Request Info) ---
    if (currentStep === 1) {
      console.log("--- Initiating 'Request Info' (Step 2) Validation ---");
      const validationResult = requestInfoSchema.safeParse(requestInfo);

      if (!validationResult.success) {
        console.warn("Validation failed:", validationResult.error.format());
        setRequestInfoErrors(validationResult.error.format());
        return;
      }

      console.log("✅ Request Info validation successful.");
      setRequestInfoErrors(null);
      // NOTE: No API call here yet, just proceeding to the next step.
    }

    if (currentStep < steps.length - 1) {
      console.log(`Moving from step ${currentStep + 1} to ${currentStep + 2}`);
      setCurrentStep(currentStep + 1);
    }
  };

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <Button
        variant="default"
        className="ml-4"
        onClick={handleCreateRequest}
        disabled={isCreatingRequest}
      >
        {isCreatingRequest ? "Creating..." : "Create Request"}
      </Button>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader className="mt-2 items-center">
          <DialogTitle>Send a new request</DialogTitle>
          <DialogDescription>Initiate a new shipment request</DialogDescription>
        </DialogHeader>

        <div className="flex justify-between mb-4 mt-4 relative">
          {steps.map((step, index) => (
            <div
              key={step.id}
              className="flex flex-col items-center z-10 w-1/5"
            >
              <div
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center border-2 text-xs font-medium bg-background",
                  currentStep > index
                    ? "bg-primary text-primary-foreground border-primary"
                    : currentStep === index
                    ? "border-primary text-primary"
                    : "border-muted-foreground text-muted-foreground"
                )}
              >
                {currentStep > index ? (
                  <Check className="h-4 w-4" />
                ) : (
                  index + 1
                )}
              </div>
              <span
                className={cn(
                  "text-xs text-center mt-1 hidden sm:block",
                  currentStep >= index
                    ? "text-primary font-medium"
                    : "text-muted-foreground"
                )}
              >
                {step.title}
              </span>
            </div>
          ))}
          <div
            className="absolute top-4 left-0 w-full h-px bg-muted-foreground sm:block hidden"
            style={{ transform: "translateY(-50%)", zIndex: 0 }}
          >
            <div
              className="h-full bg-primary"
              style={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
            ></div>
          </div>
        </div>

        <div className="pb-4">
          {currentStep === 0 && (
            <div className="space-y-6">
              <h3 className="text-lg font-medium">Upload Documents</h3>
              <div className="text-sm text-muted-foreground mb-4">
                Please upload the required documents for your shipment request.
              </div>

              <div className="space-y-6">
                <FileUploadField
                  label="Credential Invoice"
                  value={selectedFiles.credentialInvoice}
                  onChange={(file) =>
                    handleSingleFileChange("credentialInvoice", file)
                  }
                  error={fileErrors?.credentialInvoice?._errors[0]}
                  disabled={isUploading}
                />

                <FileUploadField
                  label="Packing List"
                  value={selectedFiles.packingList}
                  onChange={(file) =>
                    handleSingleFileChange("packingList", file)
                  }
                  error={fileErrors?.packingList?._errors[0]}
                  disabled={isUploading}
                />

                <FileUploadField
                  label="Bill of Lading"
                  value={selectedFiles.billOfLading}
                  onChange={(file) =>
                    handleSingleFileChange("billOfLading", file)
                  }
                  error={fileErrors?.billOfLading?._errors[0]}
                  disabled={isUploading}
                />
              </div>

              {hasSelectedFiles && (
                <div className="mt-6 space-y-3">
                  <h4 className="text-sm font-medium">Selected Documents</h4>
                  <div className="border rounded-md p-3 space-y-2">
                    {selectedFiles.credentialInvoice && (
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center truncate">
                          <FileText className="h-4 w-4 mr-2 text-muted-foreground flex-shrink-0" />
                          <span className="truncate">
                            {selectedFiles.credentialInvoice.name}
                          </span>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
                          onClick={() => removeFile("credentialInvoice")}
                          disabled={isUploading}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                    {selectedFiles.packingList && (
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center truncate">
                          <FileText className="h-4 w-4 mr-2 text-muted-foreground flex-shrink-0" />
                          <span className="truncate">
                            {selectedFiles.packingList.name}
                          </span>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
                          onClick={() => removeFile("packingList")}
                          disabled={isUploading}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                    {selectedFiles.billOfLading && (
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center truncate">
                          <FileText className="h-4 w-4 mr-2 text-muted-foreground flex-shrink-0" />
                          <span className="truncate">
                            {selectedFiles.billOfLading.name}
                          </span>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
                          onClick={() => removeFile("billOfLading")}
                          disabled={isUploading}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              )}
              <div className="text-sm text-muted-foreground">
                Supported file types: PDF, DOC, DOCX, JPG, PNG (Max size: 10MB)
              </div>
            </div>
          )}

          {/* --- UPDATED: JSX for Step 2 (Request Info) --- */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Request Information</h3>
              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="origin-port">Origin Port</Label>
                  <Input
                    id="origin-port"
                    placeholder="Enter Origin Port"
                    value={requestInfo.originPort}
                    onChange={(e) =>
                      handleRequestInfoChange("originPort", e.target.value)
                    }
                    className={cn(
                      requestInfoErrors?.originPort && "border-red-500"
                    )}
                  />
                  {requestInfoErrors?.originPort && (
                    <p className="text-sm font-medium text-red-500">
                      {requestInfoErrors.originPort._errors[0]}
                    </p>
                  )}
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="destination-port">Destination Port</Label>
                  <Input
                    id="destination-port"
                    placeholder="Enter Destination Port"
                    value={requestInfo.destinationPort}
                    onChange={(e) =>
                      handleRequestInfoChange("destinationPort", e.target.value)
                    }
                    className={cn(
                      requestInfoErrors?.destinationPort && "border-red-500"
                    )}
                  />
                  {requestInfoErrors?.destinationPort && (
                    <p className="text-sm font-medium text-red-500">
                      {requestInfoErrors.destinationPort._errors[0]}
                    </p>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label>Shipper</Label>
                    <Select
                      value={requestInfo.shipper}
                      onValueChange={(value) =>
                        handleRequestInfoChange("shipper", value || "")
                      }
                    >
                      <SelectTrigger
                        className={cn(
                          requestInfoErrors?.shipper && "border-red-500"
                        )}
                      >
                        <SelectValue placeholder="Select Shipper" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="shipper-a">Shipper A</SelectItem>
                        <SelectItem value="shipper-b">Shipper B</SelectItem>
                        <SelectItem value="shipper-c">Shipper C</SelectItem>
                      </SelectContent>
                    </Select>
                    {requestInfoErrors?.shipper && (
                      <p className="text-sm font-medium text-red-500">
                        {requestInfoErrors.shipper._errors[0]}
                      </p>
                    )}
                  </div>

                  <div className="grid gap-2">
                    <Label>Consignee</Label>
                    <Select
                      value={requestInfo.consignee}
                      onValueChange={(value) =>
                        handleRequestInfoChange("consignee", value || "")
                      }
                    >
                      <SelectTrigger
                        className={cn(
                          requestInfoErrors?.consignee && "border-red-500"
                        )}
                      >
                        <SelectValue placeholder="Select Consignee" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="consignee-a">Consignee A</SelectItem>
                        <SelectItem value="consignee-b">Consignee B</SelectItem>
                        <SelectItem value="consignee-c">Consignee C</SelectItem>
                      </SelectContent>
                    </Select>
                    {requestInfoErrors?.consignee && (
                      <p className="text-sm font-medium text-red-500">
                        {requestInfoErrors.consignee._errors[0]}
                      </p>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label>Shipment Type</Label>
                    <Select
                      value={requestInfo.shipmentType}
                      onValueChange={(value) =>
                        handleRequestInfoChange("shipmentType", value || "")
                      }
                    >
                      <SelectTrigger
                        className={cn(
                          requestInfoErrors?.shipmentType && "border-red-500"
                        )}
                      >
                        <SelectValue placeholder="Select Type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="import">Import</SelectItem>
                        <SelectItem value="export">Export</SelectItem>
                      </SelectContent>
                    </Select>
                    {requestInfoErrors?.shipmentType && (
                      <p className="text-sm font-medium text-red-500">
                        {requestInfoErrors.shipmentType._errors[0]}
                      </p>
                    )}
                  </div>

                  <div className="grid gap-2">
                    <Label>Shipment Mode</Label>
                    <Select
                      value={requestInfo.shipmentMode}
                      onValueChange={(value) =>
                        handleRequestInfoChange("shipmentMode", value || "")
                      }
                    >
                      <SelectTrigger
                        className={cn(
                          requestInfoErrors?.shipmentMode && "border-red-500"
                        )}
                      >
                        <SelectValue placeholder="Select Mode" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="airFreight">Air Freight</SelectItem>
                        <SelectItem value="landFreight">
                          Land Freight
                        </SelectItem>
                        <SelectItem value="seaFreightssl">
                          Sea Freight SSL
                        </SelectItem>
                        <SelectItem value="seaFreightlcl">
                          Sea Freight LCL
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    {requestInfoErrors?.shipmentMode && (
                      <p className="text-sm font-medium text-red-500">
                        {requestInfoErrors.shipmentMode._errors[0]}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <CommoditySection
              commodities={commodities}
              setCommodities={setCommodities}
            />
          )}
          {currentStep === 3 && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Shipping Information</h3>
              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="origin">BL Number</Label>
                  <Input id="origin" placeholder="Enter BL Number" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="destination">Container Number</Label>
                  <Input
                    id="destination"
                    placeholder="Enter container number"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="shipping-date">Shipping line</Label>
                    <Input
                      id="shipping-date"
                      placeholder="Enter shipping line"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="delivery-date">Vessel Name</Label>
                    <Input id="delivery-date" placeholder="Enter vessel name" />
                  </div>
                </div>
              </div>
            </div>
          )}
          {currentStep === 4 && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Service Information</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label>What Services do you require</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Please select" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="import">Import</SelectItem>
                      <SelectItem value="export">Export</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Select your freight forwarder</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="import">Import</SelectItem>
                      <SelectItem value="export">Export</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>What BCO is the shipment for</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="import">Import</SelectItem>
                      <SelectItem value="export">Export</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-between mt-6">
          <Button
            variant="outline"
            onClick={prevStep}
            disabled={currentStep === 0 || isUploading}
          >
            Previous
          </Button>
          <Button
            onClick={
              currentStep === steps.length - 1 ? handleSubmitRequest : nextStep
            }
            disabled={isUploading}
            className="flex items-center"
          >
            {currentStep === 0 && isUploading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Uploading...
              </>
            ) : currentStep === steps.length - 1 ? (
              "Submit Request"
            ) : (
              <>
                Next Step
                <ChevronRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

"use client";

import { useState, useEffect } from "react";
import axios, { AxiosError } from "axios";
// Import icons from the lucide-react library for UI elements.
import {
  Check,
  ChevronRight,
  FileText,
  X,
  PlusCircle,
  Trash2,
} from "lucide-react";
// Import the Button component from a custom UI library.
import { Button } from "@/components/ui/button";
// Import Dialog components for creating a modal window.
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
// Import Select components for dropdown menus.
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
// Import the Input component for text fields.
import { Input } from "@/components/ui/input";
// Import the Label component for form field labels.
import { Label } from "@/components/ui/label";
// Import the Textarea component for multi-line text input.
import { Textarea } from "@/components/ui/textarea";
// Import a utility function to conditionally join class names.
import { cn } from "@/lib/utils";
import { useRequestStore } from "@/stores/requestStore";
import { RequestResponse } from "@/types/requests";
import { getSession, signIn } from "next-auth/react";

// --- Helper Components (Defined in-file to resolve import errors) ---

// Define the type for a single commodity.
type Commodity = {
  id: string;
  type: string;
  weight: string;
  value: string;
  description: string;
};

// Define props for the FileUploadField component.
type FileUploadFieldProps = {
  label: string;
  value: File | null;
  onChange: (file: File | null) => void;
};

/**
 * A component for uploading a single file.
 * It consists of a label and a file input.
 */
const FileUploadField = ({ label, onChange }: FileUploadFieldProps) => {
  // Handler for the file input's change event.
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files ? event.target.files[0] : null;
    onChange(file);
  };

  return (
    <div className="grid gap-2">
      <Label>{label}</Label>
      <Input type="file" className="text-sm" onChange={handleFileChange} />
    </div>
  );
};

// Define props for the CommoditySection component.
type CommoditySectionProps = {
  commodities: Commodity[];
  setCommodities: React.Dispatch<React.SetStateAction<Commodity[]>>;
};

/**
 * A component to manage commodity information.
 * It allows adding, removing, and editing multiple commodity entries.
 */
const CommoditySection = ({
  commodities,
  setCommodities,
}: CommoditySectionProps) => {
  // Function to add a new empty commodity entry.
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

  // Function to remove a commodity entry by its ID.
  const removeCommodity = (id: string) => {
    setCommodities(commodities.filter((c) => c.id !== id));
  };

  // Function to handle changes in a commodity's input fields.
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

// --- Main Component ---

// Define an array of objects representing the steps in the multi-step form.
const steps = [
  { id: "upload", title: "Upload Docs" },
  { id: "request", title: "Request Info" },
  { id: "commodity", title: "Commodity Info" },
  { id: "shipping", title: "Shipping Info" },
  { id: "service", title: "Service Info" },
];

// Define a TypeScript type for the state that holds the selected files.
type SelectedFiles = {
  credentialInvoice: File | null;
  packingList: File | null;
  billOfLading: File | null;
};

// Define the main component for the multi-step dialog.
export default function MultiStepDialog() {
  // State to keep track of the current active step (index).
  const [currentStep, setCurrentStep] = useState(0);
  // State to programmatically control the opening and closing of the dialog.
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  // State to store the unique request ID received from the backend.
  const [requestId, setRequestId] = useState<string | null>(null);
  // State to manage the loading status of the initial request creation.
  const [isCreatingRequest, setIsCreatingRequest] = useState(false);
  // State to store the files selected by the user.
  const [selectedFiles, setSelectedFiles] = useState<SelectedFiles>({
    credentialInvoice: null,
    packingList: null,
    billOfLading: null,
  });

  // State to manage the list of commodities. It starts with one empty commodity object.
  const [commodities, setCommodities] = useState<Commodity[]>([
    {
      id: "commodity-1",
      type: "",
      weight: "",
      value: "",
      description: "",
    },
  ]);

  // State to track if at least one file has been selected.
  const [hasSelectedFiles, setHasSelectedFiles] = useState(false);

  // A side-effect that runs whenever the `selectedFiles` state changes.
  useEffect(() => {
    // Check if any of the file properties in the state are not null.
    const hasFiles =
      selectedFiles.credentialInvoice !== null ||
      selectedFiles.packingList !== null ||
      selectedFiles.billOfLading !== null;
    // Update the `hasSelectedFiles` state based on the check.
    setHasSelectedFiles(hasFiles);
  }, [selectedFiles]);

  const setRequestData = useRequestStore((state) => state.setRequestData);

  const handleCreateRequest = async () => {
    setIsCreatingRequest(true);

    try {
      const session = await getSession();
      const token = session?.user.accessToken;

      if (!token) {
        console.log("No session token found. Redirecting to sign-in page...");
        // 2. Call the signIn() function to redirect the user
        await signIn();
        return;
      }

      console.log("Sending authenticated request to create a new shipment...");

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
      console.log("Backend responded with ID:", id, "and Status:", status);

      setRequestData(id, status);
      setRequestId(id);
      setIsDialogOpen(true);
    } catch (err) {
      const error = err as AxiosError;
      if (error.response?.status === 401) {
        console.error(
          "Authorization failed. Token is invalid or expired. Redirecting to sign-in."
        );
        //redirect if the server rejects the token
        await signIn();
      } else {
        console.error(
          "Failed to create request:",
          error.response?.data || error.message
        );
      }
    } finally {
      // This will only run if no redirect happens
      setIsCreatingRequest(false);
    }
  };
  // Handler for the final submission of the entire form.
  const handleSubmitRequest = () => {
    // This function would send all collected data to the backend using the stored requestId.
    console.log(`Submitting all data for request ID: ${requestId}`);
    console.log("Final data includes:", {
      selectedFiles,
      commodities,
      // ...and data from other steps would be included here.
    });

    // In a real app, you would make a PUT or POST request here. For example:
    // await fetch(`/api/requests/${requestId}`, {
    //   method: 'PUT',
    //   body: JSON.stringify({ commodities, ...otherFormData }),
    // });

    // Close the dialog and reset the state for a new request.
    setIsDialogOpen(false);
    setCurrentStep(0);
    setRequestId(null);
    // You would also reset other form states (files, commodities, etc.) here.
  };

  // Handler function to update the state when a file is selected or changed.
  const handleSingleFileChange = (
    fileType: "credentialInvoice" | "packingList" | "billOfLading",
    file: File | null
  ) => {
    // Update the `selectedFiles` state, keeping the other files unchanged.
    setSelectedFiles((prev) => ({
      ...prev,
      [fileType]: file,
    }));
  };

  // Handler function to remove a specific file from the state.
  const removeFile = (fileType: keyof SelectedFiles) => {
    // Set the specific file type back to null.
    setSelectedFiles((prev) => ({
      ...prev,
      [fileType]: null,
    }));
  };

  // Function to advance to the next step if not on the last step.
  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      // Here you could also add logic to send the data of the completed step to the backend
      // using the `requestId` before moving to the next step.
      console.log(
        `Saving data for step ${currentStep + 1} with requestId: ${requestId}`
      );
      setCurrentStep(currentStep + 1);
    }
  };

  // Function to go back to the previous step if not on the first step.
  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Render the component's JSX structure.
  return (
    // The Dialog's open state is now controlled by our `isDialogOpen` state variable.
    // `onOpenChange` ensures the dialog can be closed (e.g., by pressing Esc or clicking outside).
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      {/* This button's onClick handler now initiates the backend request. */}
      {/* We replace the DialogTrigger to have full control over when the dialog opens. */}
      <Button
        variant="default"
        className="ml-4"
        onClick={handleCreateRequest}
        disabled={isCreatingRequest} // Disable button while the request is in progress.
      >
        {isCreatingRequest ? "Creating..." : "Create Request"}
      </Button>
      {/* The content of the dialog, with responsive width and scrolling for overflow. */}
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        {/* The header section of the dialog. */}
        <DialogHeader className="mt-2 items-center">
          <DialogTitle>Send a new request</DialogTitle>
          <DialogDescription>Initiate a new shipment request</DialogDescription>
        </DialogHeader>

        {/* The visual progress indicator for the steps. */}
        <div className="flex justify-between mb-4 mt-4 relative">
          {/* Map over the `steps` array to render each step indicator. */}
          {steps.map((step, index) => (
            <div
              key={step.id}
              className="flex flex-col items-center z-10 w-1/5"
            >
              {/* The circular indicator for each step. */}
              <div
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center border-2 text-xs font-medium bg-background",
                  // Apply styles based on whether the step is completed, current, or pending.
                  currentStep > index
                    ? "bg-primary text-primary-foreground border-primary"
                    : currentStep === index
                    ? "border-primary text-primary"
                    : "border-muted-foreground text-muted-foreground"
                )}
              >
                {/* Show a checkmark for completed steps, otherwise show the step number. */}
                {currentStep > index ? (
                  <Check className="h-4 w-4" />
                ) : (
                  index + 1
                )}
              </div>
              {/* The title of the step, displayed below the indicator. */}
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
          {/* The connecting line between the step indicators. */}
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

        {/* Container for the content of the currently active step. */}
        <div className="pb-4">
          {/* Content for Step 0: Upload Documents */}
          {currentStep === 0 && (
            <div className="space-y-6">
              <h3 className="text-lg font-medium">Upload Documents</h3>
              <div className="text-sm text-muted-foreground mb-4">
                Please upload the required documents for your shipment request
              </div>

              <div className="space-y-6">
                {/* File upload field for the Credential Invoice. */}
                <FileUploadField
                  label="Credential Invoice"
                  value={selectedFiles.credentialInvoice}
                  onChange={(file) =>
                    handleSingleFileChange("credentialInvoice", file)
                  }
                />

                {/* File upload field for the Packing List. */}
                <FileUploadField
                  label="Packing List"
                  value={selectedFiles.packingList}
                  onChange={(file) =>
                    handleSingleFileChange("packingList", file)
                  }
                />

                {/* File upload field for the Bill of Lading. */}
                <FileUploadField
                  label="Bill of Lading"
                  value={selectedFiles.billOfLading}
                  onChange={(file) =>
                    handleSingleFileChange("billOfLading", file)
                  }
                />
              </div>

              {/* A preview section for the files that have been selected. */}
              {hasSelectedFiles && (
                <div className="mt-6 space-y-3">
                  <h4 className="text-sm font-medium">Selected Documents</h4>
                  <div className="border rounded-md p-3 space-y-2">
                    {/* Display the name of the credential invoice if it exists. */}
                    {selectedFiles.credentialInvoice && (
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center truncate">
                          <FileText className="h-4 w-4 mr-2 text-muted-foreground flex-shrink-0" />
                          <span className="truncate">
                            {selectedFiles.credentialInvoice.name}
                          </span>
                        </div>
                        {/* Button to remove the selected file. */}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
                          onClick={() => removeFile("credentialInvoice")}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    )}

                    {/* Display the name of the packing list if it exists. */}
                    {selectedFiles.packingList && (
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center truncate">
                          <FileText className="h-4 w-4 mr-2 text-muted-foreground flex-shrink-0" />
                          <span className="truncate">
                            {selectedFiles.packingList.name}
                          </span>
                        </div>
                        {/* Button to remove the selected file. */}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
                          onClick={() => removeFile("packingList")}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    )}

                    {/* Display the name of the bill of lading if it exists. */}
                    {selectedFiles.billOfLading && (
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center truncate">
                          <FileText className="h-4 w-4 mr-2 text-muted-foreground flex-shrink-0" />
                          <span className="truncate">
                            {selectedFiles.billOfLading.name}
                          </span>
                        </div>
                        {/* Button to remove the selected file. */}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
                          onClick={() => removeFile("billOfLading")}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Informational text about supported file types and size limits. */}
              <div className="text-sm text-muted-foreground">
                Supported file types: PDF, DOC, DOCX, JPG, PNG (Max size: 10MB)
              </div>
            </div>
          )}

          {/* Content for Step 1: Request Information */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Request Information</h3>
              <div className="grid gap-4">
                {/* Input for Origin Port. */}
                <div className="grid gap-2">
                  <Label htmlFor="request-name">Origin Port</Label>
                  <Input id="request-name" placeholder="Enter Origin Port" />
                </div>
                {/* Input for Destination Port. */}
                <div className="grid gap-2">
                  <Label htmlFor="request-type">Destination Port</Label>
                  <Input
                    id="request-type"
                    placeholder="Enter Destination Port"
                  />
                </div>
                {/* Select dropdowns for Shipper and Consignee. */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label>Shipper</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select Shipper" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="light">Light</SelectItem>
                        <SelectItem value="dark">Dark</SelectItem>
                        <SelectItem value="system">System</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Consignee</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select Consignee" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="light">Light</SelectItem>
                        <SelectItem value="dark">Dark</SelectItem>
                        <SelectItem value="system">System</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                {/* Select dropdowns for Shipment Type and Mode. */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label>Shipment Type</Label>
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
                    <Label>Shipment Mode</Label>
                    <Select>
                      <SelectTrigger>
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
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Content for Step 2: Commodity Information */}
          {currentStep === 2 && (
            // Render the in-file CommoditySection component.
            <CommoditySection
              commodities={commodities}
              setCommodities={setCommodities}
            />
          )}

          {/* Content for Step 3: Shipping Information */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Shipping Information</h3>
              <div className="grid gap-4">
                {/* Input for BL Number. */}
                <div className="grid gap-2">
                  <Label htmlFor="origin">BL Number</Label>
                  <Input id="origin" placeholder="Enter BL Number" />
                </div>
                {/* Input for Container Number. */}
                <div className="grid gap-2">
                  <Label htmlFor="destination">Container Number</Label>
                  <Input
                    id="destination"
                    placeholder="Enter container number"
                  />
                </div>
                {/* Inputs for Shipping Line and Vessel Name. */}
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

          {/* Content for Step 4: Service Information */}
          {currentStep === 4 && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Service Information</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                {/* Select dropdown for required services. */}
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
                {/* Select dropdown for the freight forwarder. */}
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
                {/* Select dropdown for the BCO. */}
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

        {/* Navigation buttons at the bottom of the dialog. */}
        <div className="flex justify-between mt-6">
          {/* The "Previous" button. */}
          <Button
            variant="outline"
            onClick={prevStep}
            disabled={currentStep === 0} // Disabled on the first step.
          >
            Previous
          </Button>

          {/* The "Next" or "Submit" button. */}
          <Button
            onClick={
              // If it's the last step, call handleSubmitRequest. Otherwise, go to the next step.
              currentStep === steps.length - 1 ? handleSubmitRequest : nextStep
            }
            className="flex items-center"
          >
            {/* The button text changes based on the current step. */}
            {currentStep === steps.length - 1 ? (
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

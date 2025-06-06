import { useState } from "react";
import { type Commodity } from "@/steps/CommoditySection"; // Ensure correct path

// Define a clear type for all form data
export type SelectedFiles = {
  credentialInvoice: File | null;
  packingList: File | null;
  billOfLading: File | null;
};

export type FormData = {
  // Step 1
  files: SelectedFiles;
  // Step 2
  originPort: string;
  destinationPort: string;
  shipper: string;
  consignee: string;
  shipmentType: "import" | "export" | "";
  shipmentMode: "air" | "land" | "sea_ssl" | "sea_lcl" | "";
  // Step 3
  commodities: Commodity[];
  // Step 4
  blNumber: string;
  containerNumber: string;
  shippingLine: string;
  vesselName: string;
  // Step 5
  requiredServices: string;
  freightForwarder: string;
  bco: string;
};

const initialFormData: FormData = {
  files: {
    credentialInvoice: null,
    packingList: null,
    billOfLading: null,
  },
  originPort: "",
  destinationPort: "",
  shipper: "",
  consignee: "",
  shipmentType: "",
  shipmentMode: "",
  commodities: [
    { id: "commodity-1", type: "", weight: "", value: "", description: "" },
  ],
  blNumber: "",
  containerNumber: "",
  shippingLine: "",
  vesselName: "",
  requiredServices: "",
  freightForwarder: "",
  bco: "",
};
// This type should be defined where it can be shared, e.g., in useMultiStepForm.ts
export type Commodity = {
  id: string;
  type: string;
  weight: string;
  value: string;
  description: string;
};

export function useMultiStepForm(totalSteps: number) {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<FormData>(initialFormData);

  const nextStep = () => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const updateFormData = (updatedData: Partial<FormData>) => {
    setFormData((prev) => ({ ...prev, ...updatedData }));
  };

  return {
    currentStep,
    formData,
    setFormData: updateFormData,
    nextStep,
    prevStep,
    isFirstStep: currentStep === 0,
    isLastStep: currentStep === totalSteps - 1,
  };
}

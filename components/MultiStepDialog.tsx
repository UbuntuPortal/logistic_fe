"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

// New modular imports
import { MultiStepProgress } from "./MultiStepProgress";
import { StepNavigation } from "./StepNavigation";
import { UploadStep } from "./steps/UploadStep";
import { RequestInfoStep } from "./steps/RequestInfoStep";
import { CommoditySection } from "./steps/CommoditySection"; // Assuming this is already a separate component
import { ShippingInfoStep } from "./steps/ShippingInfoStep";
import { ServiceInfoStep } from "./steps/ServiceInfoStep";

// Custom hook for managing form state (see below)
import { useMultiStepForm, type FormData } from "./useMultiStepForm";

// Define the steps configuration in a more robust way
export const steps = [
  { id: "upload", title: "Upload Docs", component: UploadStep },
  { id: "request", title: "Request Info", component: RequestInfoStep },
  { id: "commodity", title: "Commodity Info", component: CommoditySection },
  { id: "shipping", title: "Shipping Info", component: ShippingInfoStep },
  { id: "service", title: "Service Info", component: ServiceInfoStep },
];

export default function MultiStepDialog() {
  const {
    currentStep,
    formData,
    setFormData,
    nextStep,
    prevStep,
    isFirstStep,
    isLastStep,
  } = useMultiStepForm(steps.length);

  const CurrentStepComponent = steps[currentStep].component;

  const handleSubmit = () => {
    // Here you would typically send the formData to your API
    console.log("Form submitted:", formData);
    // You might want to close the dialog and reset the form here
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button className="bg-[#A5C4D4] hover:bg-[#547485] text-white px-5 py-2">
          ADD A REQUEST
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader className="mt-2 items-center">
          <DialogTitle>Send a new request</DialogTitle>
          <DialogDescription>Initiate a new shipment request</DialogDescription>
        </DialogHeader>

        <MultiStepProgress steps={steps} currentStep={currentStep} />

        <div className="pb-4 mt-8">
          <CurrentStepComponent data={formData} updateData={setFormData} />
        </div>

        <StepNavigation
          onNext={isLastStep ? handleSubmit : nextStep}
          onBack={prevStep}
          isBackDisabled={isFirstStep}
          nextButtonText={isLastStep ? "Submit Request" : "Next Step"}
        />
      </DialogContent>
    </Dialog>
  );
}

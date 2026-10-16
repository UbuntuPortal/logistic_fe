"use client";

import { useState } from "react";
import { useStableCallback } from "@/hooks/useStableCallback";
import axios from "axios";
import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

// Import step components
import VendorDetailsStep, {
  VendorDetailsInfo,
} from "@/components/ff/vendors/create/steps/VendorDetailsStep";
import PaymentInfoStep, {
  PaymentInfo,
} from "@/components/ff/vendors/create/steps/PaymentInfoStep";

import { useStepContext } from "@/components/shared/StepContext";
import { useCreateVendor } from "@/lib/api";

export default function CreateVendorPage() {
  const router = useRouter();
  const notifyStepValidation0 = useStableCallback((isValid: boolean) =>
    setStepValidation(0, isValid)
  );
  const notifyStepValidation1 = useStableCallback((isValid: boolean) =>
    setStepValidation(1, isValid)
  );
  const { currentStep, setCurrentStep, setStepValidation } = useStepContext();

  // Use TanStack Query mutation for creating vendor
  const createVendorMutation = useCreateVendor();

  // Form data state
  const [vendorDetails, setVendorDetails] = useState<VendorDetailsInfo>({
    name: "",
    email: "",
    service_ids: [],
  });

  const [paymentInfo, setPaymentInfo] = useState<PaymentInfo>({
    payment_timing: "BEFORE",
    days_due: "",
    percentage_due: "",
    payment_method: "BANK",
    country: "",
    bank_name: "",
    account_number: "",
    mobile_network: "",
    mobile_code: "",
  });

  const nextStep = () => {
    if (currentStep < 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    const vendorData = {
      // Vendor Details
      name: vendorDetails.name,
      email: vendorDetails.email,
      service_ids: vendorDetails.service_ids.map(id => id),

      // Payment Info
      payment_timing: paymentInfo.payment_timing,
      days_due:
        paymentInfo.days_due === ""
          ? undefined
          : parseInt(paymentInfo.days_due, 10),
      percentage_due: paymentInfo.percentage_due,
      payment_method: paymentInfo.payment_method,
      country: paymentInfo.country,
      bank_name: paymentInfo.bank_name,
      account_number: paymentInfo.account_number,
      mobile_network: paymentInfo.mobile_network || undefined,
      mobile_code: paymentInfo.mobile_code || undefined,
    };

    if (!vendorData.payment_timing) {
      console.log("Payment timing is required");
      return;
    }

    createVendorMutation.mutate(vendorData, {
      onSuccess: response => {
        toast.success("Vendor created successfully!", {
          description: `Vendor ID: ${response.vendor_id}`,
        });
        // Redirect to the vendor view page
        router.push(`/ff/vendors/${response.vendor_id}`);
      },
      onError: (error: Error) => {
        const apiMessage = axios.isAxiosError<{ message?: string }>(error)
          ? error.response?.data?.message
          : undefined;
        console.error("Error creating vendor:", error, apiMessage);
        toast.error("Failed to create vendor", {
          description: apiMessage || "Please try again later",
        });
      },
    });
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <VendorDetailsStep
            data={vendorDetails}
            onDataChange={setVendorDetails}
            onValidationChange={notifyStepValidation0}
          />
        );
      case 1:
        return (
          <PaymentInfoStep
            data={paymentInfo}
            onDataChange={setPaymentInfo}
            onValidationChange={notifyStepValidation1}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Step Content */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="p-6 lg:p-8">{renderCurrentStep()}</div>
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
          {currentStep < 1 && (
            <Button variant="link" className="text-muted-foreground">
              I&apos;ll do this later
            </Button>
          )}

          <Button
            onClick={currentStep === 1 ? handleSubmit : nextStep}
            disabled={currentStep === 1 && createVendorMutation.isPending}
            className="flex items-center gap-2 rounded-lg bg-primary px-8 py-2.5 font-medium text-white hover:bg-primary/90"
          >
            {currentStep === 1 ? (
              createVendorMutation.isPending ? (
                "Creating..."
              ) : (
                "Create Vendor"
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

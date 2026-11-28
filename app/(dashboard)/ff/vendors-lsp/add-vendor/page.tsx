"use client";
import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useCreateVendor } from "@/lib/api";
import {
  AddVendorHeader,
  AddVendorSideNav,
  AddVendorDetailsForm,
  AddVendorFinanceForm,
} from "./components";

interface AddVendorFormData {
  // Vendor Details (Step 1)
  name: string;
  email: string;
  service_ids: string[];

  // Finance Info (Step 2)
  payment_timing: "BEFORE" | "AFTER";
  days_due: string;
  percentage_due: string;
  payment_method: "BANK" | "MOBILE_MONEY" | "BOTH";
  country: string;
  bank_name: string;
  account_number: string;
  mobile_network: string;
  mobile_code: string;
}

const AddVendorPage = () => {
  const router = useRouter();
  const createVendorMutation = useCreateVendor();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<AddVendorFormData>({
    // Vendor Details (Step 1)
    name: "",
    email: "",
    service_ids: [""],

    // Finance Info (Step 2)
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

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]:
        name === "service_ids"
          ? JSON.parse(value)
          : name === "days_due"
            ? value.replace(/[^0-9]/g, "") // only allow digits
            : value,
    });
  };

  const nextStep = () => {
    setCurrentStep(2);
  };

  const prevStep = () => {
    setCurrentStep(1);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const body = {
      ...formData,
      days_due:
        formData.days_due === "" ? undefined : parseInt(formData.days_due, 10),
    };

    createVendorMutation.mutate(body, {
      onSuccess: () => {
        toast.success("Vendor Added Successfully");
        router.push("/ff/vendors");
      },
      onError: (error: Error) => {
        const apiMessage = axios.isAxiosError<{ message?: string }>(error)
          ? error.response?.data?.message
          : undefined;
        console.error("Error adding vendor:", error, apiMessage);
        toast.error(
          error?.message ||
            apiMessage ||
            "Failed to add vendor. Please try again."
        );
      },
    });
  };

  return (
    <>
      <AddVendorHeader />
      <div className="flex h-[90vh]">
        <div className="w-[100px] shrink-0 md:w-[250px] lg:w-[400px]">
          <AddVendorSideNav
            currentStep={currentStep}
            setCurrentStep={setCurrentStep}
          />
        </div>
        <div className="flex-grow overflow-y-auto">
          {currentStep === 1 ? (
            <AddVendorDetailsForm
              formData={formData}
              handleInputChange={handleInputChange}
              nextStep={nextStep}
            />
          ) : (
            <AddVendorFinanceForm
              formData={formData}
              handleInputChange={handleInputChange}
              prevStep={prevStep}
              handleSubmit={handleSubmit}
              isSubmitting={createVendorMutation.isPending}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default AddVendorPage;

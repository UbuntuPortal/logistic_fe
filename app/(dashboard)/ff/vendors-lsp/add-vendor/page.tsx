"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useCreateVendor } from "@/lib/api";
import {
  AddVendorHeader,
  AddVendorSideNav,
  AddVendorDetailsForm,
  AddVendorFinanceForm,
} from "./components";

const AddVendorPage = () => {
  const router = useRouter();
  const createVendorMutation = useCreateVendor();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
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

    createVendorMutation.mutate(body as any, {
      onSuccess: () => {
        toast.success("Vendor Added Successfully");
        router.push("/ff/vendors");
      },
      onError: (error: any) => {
        console.error("Error adding vendor:", error);
        toast.error(
          error?.message || "Failed to add vendor. Please try again."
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

"use client";
import Image from "next/image";
import {
  ArrowRight,
  BookText,
  ChevronDown,
  Loader,
  Circle,
} from "lucide-react";
import { useState } from "react";

export const AddVendorHeader = () => {
  return (
    <div className="w-[100%] bg-primary px-10 py-4 h-[10vh] md:h-[5vh] lg:h-[10vh] flex items-center">
      <Image
        src="/ubuntu-logo-new.png"
        width={200}
        height={200}
        alt="Ubuntu Logo"
      />
    </div>
  );
};

interface AddVendorSideNavProps {
  currentStep: number;
  setCurrentStep: (step: number) => void;
}

export const AddVendorSideNav = ({
  currentStep,
  setCurrentStep,
}: AddVendorSideNavProps) => {
  return (
    <div
      className="relative w-[100px] md:w-[250px] lg:w-[400px] inset-0 h-[90vh] flex px-4 py-4 md:py-20 justify-center text-white bg-cover bg-center"
      style={{
        backgroundImage: `url(/96358ff10bd8de071032dbafe45d3a20.png)`,
      }}
    >
      <div className="absolute inset-0 bg-black/50 z-0" />
      <div className="relative z-10 w-full">
        <div className="hidden md:block text-center">
          <h1 className="font-bold text-2xl underline">Add a Vendor</h1>
          <h6 className="text-xs font-normal font-Be_Vietnam_Pro">
            Create a new vendor profile
          </h6>
          <div className="my-8 md:my-16 text-left flex justify-center items-center gap-3">
            <div className="h-14 w-1 flex flex-col rounded-full border-none">
              <div
                className={`h-1/2 ${
                  currentStep === 1 ? "bg-primary" : "bg-[#FCFCFD]"
                } rounded-md`}
              ></div>
              <div
                className={`h-1/2 ${
                  currentStep === 2 ? "bg-primary" : "bg-[#FCFCFD]"
                } rounded-md`}
              ></div>
            </div>
            <div className="flex flex-col items-start gap-3 font-Be_Vietnam_Pro">
              <div
                className={`flex items-center gap-1 cursor-pointer ${
                  currentStep === 1 ? "text-white" : "text-[#969BA0]"
                }`}
                onClick={() => setCurrentStep(1)}
              >
                <BookText
                  size={15}
                  color={currentStep === 1 ? "#FFF" : "#969BA0"}
                />
                <h6 className="font-normal text-xs">Vendor Details</h6>
              </div>
              <div
                className={`flex items-center gap-1 cursor-pointer ${
                  currentStep === 2 ? "text-white" : "text-[#a0a3a6]"
                }`}
                onClick={() => setCurrentStep(2)}
              >
                <BookText
                  size={15}
                  color={currentStep === 2 ? "#FFF" : "#a0a3a6"}
                />
                <h6 className="font-normal text-xs">Finance Info</h6>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
interface AddVendorDetailsFormProps {
  formData: {
    name: string;
    email: string;
    service_ids: number[];
  };
  handleInputChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => void;
  nextStep: () => void;
}

export const AddVendorDetailsForm = ({
  formData,
  handleInputChange,
  nextStep,
}: AddVendorDetailsFormProps) => {
  const handleServiceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = parseInt(e.target.value);
    handleInputChange({
      target: {
        name: "service_ids",
        value: JSON.stringify([value]),
      },
    } as React.ChangeEvent<HTMLInputElement>);
  };
  return (
    <div className="px-4 lg:px-28 py-4">
      <p className="font-normal text-xs text-right">Step 1 of 2</p>
      <h1 className="font-extrabold text-3xl mt-8">Vendor Details</h1>
      <p className="font-normal text-xs mt-1">
        Provide specific vendor information
      </p>
      <form className="my-12 md:w-[90%] lg:w-[70%] flex flex-col gap-4 font-Be_Vietnam_Pro">
        <div>
          <label htmlFor="name" className="block text-base font-semibold">
            Vendor Name
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="Please Enter Name"
            className="w-full px-4 text-xs py-3 mt-1 bg-[#FCFCFD] border border-[#F1F1F3] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#F1F1F3]"
          />
        </div>
        <div>
          <label htmlFor="email" className="block text-base font-semibold">
            Email Address
            <span className="font-normal text-xs"> (optional)</span>
          </label>
          <input
            type="text"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            placeholder="Please Enter Email Address"
            className="w-full px-4 text-xs py-3 mt-1 bg-[#FCFCFD] border border-[#F1F1F3] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#F1F1F3]"
          />
        </div>
        <div>
          <label
            htmlFor="service_ids"
            className="block text-base font-semibold"
          >
            Services
          </label>
          <select
            id="service_ids"
            name="service_ids"
            value={formData.service_ids[0]}
            onChange={handleServiceChange}
            className="w-full px-4 text-xs py-3 mt-1 bg-[#FCFCFD] border border-[#F1F1F3] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#F1F1F3]"
          >
            <option disabled>Select Service</option>
            <option value={1}>Port to Port</option>
            <option value={2}>Land to Port</option>
          </select>
        </div>
        <button
          type="button"
          onClick={nextStep}
          className="flex items-center justify-center gap-2 mt-16 bg-primary px-20 py-2 text-[#FFF] font-semibold text-xs cursor-pointer md:w-[50%] transition-colors duration-300 hover:bg-purple-950"
        >
          <h6>NEXT</h6>
          <ArrowRight size={15} />
        </button>
      </form>
    </div>
  );
};
interface AddVendorFinanceFormProps {
  formData: {
    payment_timing: string;
    days_due: string;
    percentage_due: string;
    payment_method: string;
    country: string;
    bank_name: string;
    account_number: string;
    mobile_network: string;
    mobile_code: string;
  };
  handleInputChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => void;
  prevStep: () => void;
  handleSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  isSubmitting: boolean;
}
export const AddVendorFinanceForm = ({
  formData,
  handleInputChange,
  handleSubmit,
  prevStep,
  isSubmitting,
}: AddVendorFinanceFormProps) => {
  const [paymentTiming, setPaymentTiming] = useState(
    formData.payment_timing || "BEFORE"
  );
  const [selectedPaymentMethods, setSelectedPaymentMethods] = useState<
    string[]
  >(["BANK", "MOBILE", "BOTH"]);

  const updatePaymentTiming = (value: string) => {
    setPaymentTiming(value);
    handleInputChange({
      target: {
        name: "payment_timing",
        value: value,
      },
    } as React.ChangeEvent<HTMLInputElement>);
  };

  const updatePaymentMethods = (methods: string[]) => {
    setSelectedPaymentMethods(methods);
    handleInputChange({
      target: {
        name: "payment_method",
        value: methods.join(","),
      },
    } as React.ChangeEvent<HTMLInputElement>);
  };

  const togglePaymentMethod = (method: string) => {
    const newMethods = selectedPaymentMethods.includes(method)
      ? selectedPaymentMethods.filter((m: string) => m !== method)
      : [...selectedPaymentMethods, method];
    updatePaymentMethods(newMethods);
  };

  return (
    <div className="px-4 lg:px-28 py-4">
      <div className="flex items-center justify-between md:hidden">
        <button
          className="text-xs px-3 py-2 bg-primary cursor-pointer text-[#FFF] font-semibold rounded-md hover:bg-[#90afbd] transition-colors duration-300"
          onClick={prevStep}
        >
          Back
        </button>
        <p className="font-normal text-xs text-right">Step 2 of 2</p>
      </div>
      <p className="hidden md:block font-normal text-xs text-right">
        Step 2 of 2
      </p>
      <h1 className="font-extrabold text-3xl mt-8">Finance Information</h1>
      <p className="font-normal text-xs mt-1">Add Vendor Payment Details</p>
      <form
        onSubmit={handleSubmit}
        className="my-12 flex flex-col gap-4 font-Be_Vietnam_Pro"
      >
        <div>
          <h6 className="text-[#656567] text-xs font-semibold mb-3">
            Payment Terms
          </h6>
          <h2 className="font-semibold">Payment Timing</h2>
          <div className="flex mt-2 space-x-2">
            <button
              type="button"
              className={`flex items-center justify-center gap-1 px-2 py-2 rounded-lg smallestText md:text-sm ${
                paymentTiming === "BEFORE"
                  ? "bg-primary/10 text-primary border border-primary"
                  : "bg-gray-100 text-gray-500"
              }`}
              onClick={() => updatePaymentTiming("BEFORE")}
            >
              {paymentTiming === "BEFORE" ? (
                <Circle
                  size={12}
                  color="hsl(var(--primary))"
                  fill="hsl(var(--primary))"
                />
              ) : (
                <Circle size={12} />
              )}
              Before Service
            </button>
            <button
              type="button"
              className={`flex items-center justify-center gap-1 px-2 py-2 rounded-lg smallestText md:text-sm ${
                paymentTiming === "AFTER"
                  ? "bg-primary/10 text-primary border border-primary"
                  : "bg-gray-100 text-gray-500"
              }`}
              onClick={() => updatePaymentTiming("AFTER")}
            >
              {paymentTiming === "AFTER" ? (
                <Circle
                  size={12}
                  color="hsl(var(--primary))"
                  fill="hsl(var(--primary))"
                />
              ) : (
                <Circle size={12} />
              )}
              After Service
            </button>
          </div>
        </div>

        {/* Number of Days and Percentage Due */}
        <div className="mb-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            {/* Number of Days */}
            <div className="w-full md:w-1/2 md:pr-2">
              <label
                htmlFor="numberOfDays"
                className="block font-semibold mb-2"
              >
                Number of Days
              </label>
              <div className="flex">
                <input
                  type="number"
                  id="days_due"
                  name="days_due"
                  value={formData.days_due}
                  onChange={handleInputChange}
                  placeholder="Please enter"
                  className="flex-grow p-2 bg-transparent border border-[#8080808C] text-xs rounded-l"
                  min="0"
                />
                <span className="px-3 py-2 bg-transparent border border-l-0 text-xs rounded-r flex items-center">
                  Days
                </span>
              </div>
            </div>

            {/* Percentage Due */}
            <div className="w-full md:w-1/2 md:pl-2">
              <label
                htmlFor="percentageDue"
                className="block font-semibold mb-2"
              >
                Percentage Due
              </label>
              <div className="flex">
                <input
                  type="number"
                  id="percentage_due"
                  name="percentage_due"
                  value={formData.percentage_due}
                  onChange={handleInputChange}
                  placeholder="Please enter"
                  className="flex-grow p-2 bg-transparent border border-[#8080808C] text-xs rounded-l"
                  min="0"
                  max="100"
                />
                <span className="px-3 py-2 bg-transparent border border-l-0 rounded-r text-xs flex items-center">
                  %
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Method */}
        <div className="mb-4">
          <h6 className="text-[#656567] text-xs font-semibold mb-3">
            Payment Method
          </h6>
          <label className="block font-semibold mb-2">Add Payment</label>
          <div className="relative">
            <div className="p-2 border rounded flex flex-wrap gap-2">
              {/* Bank Account Option */}
              <div
                className={`rounded px-3 py-1 flex items-center ${
                  selectedPaymentMethods.includes("BANK")
                    ? "bg-gray-100"
                    : "bg-[#FCFCFD] border border-gray-300"
                }`}
              >
                <span className="mr-2 text-sm">Bank Account</span>
                <button
                  type="button"
                  onClick={() => togglePaymentMethod("BANK")}
                  aria-label={
                    selectedPaymentMethods.includes("BANK")
                      ? "Remove Bank Account"
                      : "Add Bank Account"
                  }
                  className="text-red-500 hover:text-red-700"
                >
                  {selectedPaymentMethods.includes("BANK") ? "×" : "+"}
                </button>
              </div>

              {/* Mobile Money Option */}
              <div
                className={`rounded px-3 py-1 flex items-center ${
                  selectedPaymentMethods.includes("MOBILE")
                    ? "bg-gray-100"
                    : "bg-white border border-gray-300"
                }`}
              >
                <span className="mr-2 text-sm">Mobile Money</span>
                <button
                  type="button"
                  onClick={() => togglePaymentMethod("MOBILE")}
                  aria-label={
                    selectedPaymentMethods.includes("MOBILE")
                      ? "Remove Mobile Money"
                      : "Add Mobile Money"
                  }
                  className="text-gray-500 hover:text-gray-700"
                >
                  {selectedPaymentMethods.includes("MOBILE") ? "×" : "+"}
                </button>
              </div>

              {/* Both Option */}
              <div
                className={`rounded px-3 py-1 flex items-center ${
                  selectedPaymentMethods.includes("BOTH")
                    ? "bg-gray-100"
                    : "bg-white border border-gray-300"
                }`}
              >
                <span className="mr-2 text-sm">Both</span>
                <button
                  type="button"
                  onClick={() => togglePaymentMethod("BOTH")}
                  aria-label={
                    selectedPaymentMethods.includes("BOTH")
                      ? "Remove Both"
                      : "Add Both"
                  }
                  className="text-gray-500 hover:text-gray-700"
                >
                  {selectedPaymentMethods.includes("BOTH") ? "×" : "+"}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <h6 className="text-[#656567] text-xs font-semibold mb-3">
            Banking Details
          </h6>
          <div className="mb-4">
            <label className="block font-semibold mb-2">Country</label>
            <div className="relative">
              <label htmlFor="country" className="sr-only">
                Country
              </label>
              <select
                id="country"
                name="country"
                title="Country"
                value={formData.country}
                onChange={handleInputChange}
                className="w-full px-2 py-3 text-xs border rounded-lg appearance-none bg-[#FCFCFD]"
              >
                <option value="" disabled>
                  Please select
                </option>
                <option value="ghana">Ghana</option>
                <option value="nigeria">Nigeria</option>
                <option value="ivory-coast">Ivory Coast</option>
                <option value="others">Others</option>
              </select>
              <ChevronDown
                size={18}
                className="absolute right-3 top-3 text-gray-400"
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="block font-semibold mb-2">Bank Name</label>
            <label htmlFor="bank_name" className="sr-only">
              Bank Name
            </label>
            <input
              type="text"
              name="bank_name"
              placeholder="Please enter"
              value={formData.bank_name}
              onChange={handleInputChange}
              className="w-full px-2 py-3 text-xs border rounded-lg bg-[#FCFCFD]"
            />
            {/* <select id="bank_name" className="w-full p-2 border rounded">
              <option>Please select</option>
            </select> */}
          </div>

          <div className="mb-4">
            <label
              htmlFor="account_number"
              className="block font-semibold mb-2"
            >
              Account Number
            </label>
            <input
              type="text"
              name="account_number"
              placeholder="Please enter"
              value={formData.account_number}
              onChange={handleInputChange}
              className="w-full px-2 py-3 text-xs border rounded-lg bg-[#FCFCFD]"
            />
          </div>

          <div className="mb-4">
            <h6 className="text-[#656567] text-xs font-semibold mb-3">
              Mobile Money (optional)
            </h6>
            <div className="mb-4">
              <label
                htmlFor="mobile_network"
                className="block font-semibold mb-2"
              >
                Network
              </label>
              <input
                type="text"
                name="mobile_network"
                placeholder="Please enter"
                value={formData.mobile_network}
                onChange={handleInputChange}
                className="w-full px-2 py-3 text-xs border rounded-lg bg-[#FCFCFD]"
              />
              {/* <div className="relative">
                <select
                  className="w-full p-2 border rounded appearance-none bg-[#FCFCFD]"
                  title="Select a network"
                >
                  <option>Please select</option>
                </select>
                <ChevronDown
                  size={18}
                  className="absolute right-3 top-3 text-gray-400"
                />
              </div> */}
            </div>

            <div className="mb-4">
              <label htmlFor="mobile_code" className="block font-semibold mb-2">
                Mobile Money Code
              </label>
              <input
                type="text"
                name="mobile_code"
                placeholder="Please enter"
                value={formData.mobile_code}
                onChange={handleInputChange}
                className="w-full px-2 py-3 text-xs border rounded-lg bg-[#FCFCFD]"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center">
          <button
            type="submit"
            className="flex items-center justify-center gap-2 mt-16 bg-primary px-12 py-2 text-[#FFF] font-semibold text-xs cursor-pointer md:w-[50%] transition-colors duration-300 hover:bg-purple-950"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-4">
                <Loader className="animate-spin" />
              </span>
            ) : (
              "ADD VENDOR"
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

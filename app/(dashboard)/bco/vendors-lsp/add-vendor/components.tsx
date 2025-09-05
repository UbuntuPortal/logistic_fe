"use client";
import React, { useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  BookText,
  Banknote,
  ChevronDown,
  Loader,
} from "lucide-react";

export const AddVendorHeader = () => {
  return (
    <div className="h-[10vh] w-[100%] bg-[#A5C4D4] px-10 py-4 md:h-[5vh] lg:h-[10vh]">
      <Image
        src="/ubuntu-logo.png"
        width={100}
        height={100}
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
      className="inset-0 flex h-[90vh] w-[400px] justify-center bg-[#000000]/40 bg-cover bg-center py-4 text-white md:py-20"
      style={{
        backgroundImage: `url(/96358ff10bd8de071032dbafe45d3a20.png)`,
      }}
    >
      <div>
        <h1 className="text-2xl font-bold underline">Add a Vendor</h1>
        <h6 className="font-Be_Vietnam_Pro text-xs font-normal">
          Create a new vendor profile
        </h6>
        <div className="my-8 flex items-center gap-3 text-left md:my-16">
          <div className="flex h-14 w-1 flex-col rounded-full border-none">
            <div
              className={`h-1/2 ${
                currentStep === 1 ? "bg-[#A5C4D4]" : "bg-white"
              }`}
            ></div>
            <div
              className={`h-1/2 ${
                currentStep === 2 ? "bg-[#A5C4D4]" : "bg-white"
              }`}
            ></div>
          </div>
          <div className="font-Be_Vietnam_Pro flex flex-col items-start gap-3">
            <div
              className={`flex cursor-pointer items-center gap-1 ${
                currentStep === 1 ? "text-white" : "text-[#969BA0]"
              }`}
              onClick={() => setCurrentStep(1)}
            >
              <BookText
                size={15}
                color={currentStep === 1 ? "#FFF" : "#969BA0"}
              />
              <h6 className="text-xs font-normal">Vendor Details</h6>
            </div>
            <div
              className={`flex cursor-pointer items-center gap-1 ${
                currentStep === 2 ? "text-white" : "text-[#969BA0]"
              }`}
              onClick={() => setCurrentStep(2)}
            >
              <Banknote
                size={15}
                color={currentStep === 2 ? "#FFF" : "#969BA0"}
              />
              <h6 className="text-xs font-normal">Finance Info</h6>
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
    // service: string;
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
  return (
    <div className="py-4 pl-10 pr-10 md:pl-28">
      <p className="text-right text-xs font-normal">Step 1 of 2</p>
      <h1 className="mt-8 text-3xl font-extrabold">Vendor Details</h1>
      <p className="text-xs font-normal">Provide specific vendor information</p>
      <form className="font-Be_Vietnam_Pro my-12 flex flex-col gap-4 md:w-[90%] lg:w-[70%]">
        <div>
          <label className="block text-base font-semibold">Vendor Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="Please Enter Name"
            className="mt-1 w-full rounded-sm border bg-[#FCFCFD] px-4 py-3 text-xs focus:outline-none focus:ring-1 focus:ring-[#F1F1F3]"
          />
        </div>
        <div>
          <label className="block text-base font-semibold">
            Email Address
            <span className="text-xs font-normal"> (optional)</span>
          </label>
          <input
            type="text"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            placeholder="Please Enter Email Address"
            className="mt-1 w-full rounded-sm border bg-[#FCFCFD] px-4 py-3 text-xs focus:outline-none focus:ring-1 focus:ring-[#F1F1F3]"
          />
        </div>
        {/* <div>
          <label htmlFor="service" className="block text-base font-semibold">
            Services
          </label>
          <select
            id="service"
            name="service"
            value={formData.service}
            onChange={handleInputChange}
            className="w-full px-4 text-xs py-3 mt-1 bg-[#FCFCFD] border rounded-sm focus:outline-none focus:ring-1 focus:ring-[#F1F1F3]"
          >
            <option value="" disabled>
              Select Service
            </option>
            <option value="port to port">Port to Port</option>
            <option value="land to port">Land to Port</option>
          </select>
        </div> */}
        <button
          type="button"
          onClick={nextStep}
          className="mt-16 flex cursor-pointer items-center justify-center gap-2 bg-[#A5C4D4] px-12 py-2 text-xs font-semibold text-[#FFF] transition-colors duration-300 hover:bg-[#90afbd] md:w-[50%]"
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
  isSubmitting,
}: AddVendorFinanceFormProps) => {
  const [paymentTiming, setPaymentTiming] = useState(
    formData.payment_timing || "before"
  );
  const [selectedPaymentMethods, setSelectedPaymentMethods] = useState<
    string[]
  >([formData.payment_method || "bank"]);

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
      ? selectedPaymentMethods.filter(m => m !== method)
      : [...selectedPaymentMethods, method];
    updatePaymentMethods(newMethods);
  };

  return (
    <div className="py-4 pl-10 pr-10 md:pl-28">
      <p className="text-right text-xs font-normal">Step 2 of 2</p>
      <h1 className="mt-8 text-3xl font-extrabold">Finance Information</h1>
      <p className="text-xs font-normal">Add Vendor Payment Details</p>
      <form
        onSubmit={handleSubmit}
        className="font-Be_Vietnam_Pro my-12 flex flex-col gap-4 md:w-[90%] lg:w-[70%]"
      >
        <div>
          <h6 className="mb-3 text-xs font-semibold text-[#656567]">
            Payment Terms
          </h6>
          <h2 className="font-semibold">Payment Timing</h2>
          <div className="mt-2 flex space-x-2">
            <button
              type="button"
              className={`rounded-full px-4 py-2 text-sm ${
                paymentTiming === "before"
                  ? "border border-teal-200 bg-teal-100 text-teal-600"
                  : "bg-gray-100 text-gray-500"
              }`}
              onClick={() => updatePaymentTiming("before")}
            >
              Before Service
            </button>
            <button
              type="button"
              className={`rounded-full px-4 py-2 text-sm ${
                paymentTiming === "after"
                  ? "border border-teal-200 bg-teal-100 text-teal-600"
                  : "bg-gray-100 text-gray-500"
              }`}
              onClick={() => updatePaymentTiming("after")}
            >
              After Service
            </button>
          </div>
        </div>

        {/* Number of Days and Percentage Due */}
        <div className="mb-4">
          <div className="flex items-center justify-between gap-8">
            {/* Number of Days */}
            <div className="w-1/2 pr-2">
              <label
                htmlFor="numberOfDays"
                className="mb-2 block font-semibold"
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
                  className="flex-grow rounded-l border p-2"
                  min="0"
                />
                <span className="flex items-center rounded-r border border-l-0 bg-gray-100 px-3 py-2">
                  Days
                </span>
              </div>
            </div>

            {/* Percentage Due */}
            <div className="w-1/2 pl-2">
              <label
                htmlFor="percentageDue"
                className="mb-2 block font-semibold"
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
                  className="flex-grow rounded-l border p-2"
                  min="0"
                  max="100"
                />
                <span className="flex items-center rounded-r border border-l-0 bg-gray-100 px-3 py-2">
                  %
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Method */}
        <div className="mb-4">
          <h6 className="mb-3 text-xs font-semibold text-[#656567]">
            Payment Method
          </h6>
          <label className="mb-2 block font-semibold">Add Payment</label>
          <div className="relative">
            <div className="flex flex-wrap rounded border p-2">
              {selectedPaymentMethods.includes("bank") && (
                <div className="mb-1 mr-2 flex items-center rounded bg-gray-100 px-3 py-1">
                  <span className="mr-1 text-sm">Bank Account</span>
                  <button
                    type="button"
                    onClick={() => togglePaymentMethod("bank")}
                    aria-label="Remove Bank Account"
                  >
                    &times;
                  </button>
                </div>
              )}
              {selectedPaymentMethods.includes("mobile") && (
                <div className="mb-1 mr-2 flex items-center rounded bg-gray-100 px-3 py-1">
                  <span className="mr-1 text-sm">Mobile Money</span>
                  <button
                    type="button"
                    onClick={() => togglePaymentMethod("mobile")}
                    aria-label="Remove Mobile Money"
                  >
                    &times;
                  </button>
                </div>
              )}
              {selectedPaymentMethods.includes("both") && (
                <div className="mb-1 mr-2 flex items-center rounded bg-gray-100 px-3 py-1">
                  <span className="mr-1 text-sm">Both</span>
                  <button
                    type="button"
                    onClick={() => togglePaymentMethod("both")}
                    aria-label="Remove Both"
                  >
                    &times;
                  </button>
                </div>
              )}
              <div className="flex-grow"></div>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <h6 className="mb-3 text-xs font-semibold text-[#656567]">
            Banking Details
          </h6>
          <div className="mb-4">
            <label className="mb-2 block font-semibold">Country</label>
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
                className="w-full appearance-none rounded border bg-white p-2"
              >
                <option value="others">Others</option>
                <option value="ghana">Ghana</option>
                <option value="nigeria">Nigeria</option>
                <option value="ivory-coast">Ivory Coast</option>
              </select>
              <ChevronDown
                size={18}
                className="absolute right-3 top-3 text-gray-400"
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="mb-2 block font-semibold">Bank Name</label>
            <label htmlFor="bank_name" className="sr-only">
              Bank Name
            </label>
            <input
              type="text"
              name="bank_name"
              placeholder="Please enter"
              value={formData.bank_name}
              onChange={handleInputChange}
              className="w-full rounded border p-2"
            />
            {/* <select id="bank_name" className="w-full p-2 border rounded">
              <option>Please select</option>
            </select> */}
          </div>

          <div className="mb-4">
            <label
              htmlFor="account_number"
              className="mb-2 block font-semibold"
            >
              Account Number
            </label>
            <input
              type="text"
              name="account_number"
              placeholder="Please enter"
              value={formData.account_number}
              onChange={handleInputChange}
              className="w-full rounded border p-2"
            />
          </div>

          <div className="mb-4">
            <h6 className="mb-3 text-xs font-semibold text-[#656567]">
              Mobile Money (optional)
            </h6>
            <div className="mb-4">
              <label
                htmlFor="mobile_network"
                className="mb-2 block font-semibold"
              >
                Network
              </label>
              <input
                type="text"
                name="mobile_network"
                placeholder="Please enter"
                value={formData.mobile_network}
                onChange={handleInputChange}
                className="w-full rounded border p-2"
              />
              {/* <div className="relative">
                <select
                  className="w-full p-2 border rounded appearance-none bg-white"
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
              <label htmlFor="mobile_code" className="mb-2 block font-semibold">
                Mobile Money Code
              </label>
              <input
                type="text"
                name="mobile_code"
                placeholder="Please enter"
                value={formData.mobile_code}
                onChange={handleInputChange}
                className="w-full rounded border p-2"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center">
          <button
            type="submit"
            className="mt-16 flex cursor-pointer items-center justify-center gap-2 bg-[#A5C4D4] px-12 py-2 text-xs font-semibold text-[#FFF] transition-colors duration-300 hover:bg-[#90afbd] md:w-[50%]"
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

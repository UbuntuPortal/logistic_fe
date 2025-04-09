"use client";

import type React from "react";

import { ArrowLeft, ArrowRight, ChevronDown } from "lucide-react";

interface UsersStepProps {
  formData: {
    shipmentDuration: string;
    anticipatedAmount: string;
    currency: string;
  };
  handleInputChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => void;
  goToNextStep: () => void;
  goToPreviousStep: () => void;
}

export default function UsersStep({
  formData,
  handleInputChange,
  goToNextStep,
  goToPreviousStep,
}: UsersStepProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm p-6 border border-[#e6f0f3]">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-center mb-1">
          Workflow Details
        </h2>
        <p className="text-xs text-gray-500 text-center">
          Name and describe your workflow
        </p>
      </div>

      <div className="space-y-6">
        <div>
          <label
            htmlFor="shipmentDuration"
            className="block text-sm font-medium mb-2"
          >
            Shipment Duration
          </label>
          <div className="relative">
            <select
              id="shipmentDuration"
              name="shipmentDuration"
              value={formData.shipmentDuration}
              onChange={handleInputChange}
              className="w-full p-2 border border-gray-200 rounded-md text-sm appearance-none bg-white pr-8"
            >
              <option value="" disabled>
                Please Select a Duration
              </option>
              <option value="1-week">1 Week</option>
              <option value="2-weeks">2 Weeks</option>
              <option value="1-month">1 Month</option>
              <option value="3-months">3 Months</option>
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
              <ChevronDown size={16} />
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="anticipatedAmount"
            className="block text-sm font-medium mb-2"
          >
            Total Anticipated Amount
          </label>
          <div className="flex">
            <input
              type="text"
              id="anticipatedAmount"
              name="anticipatedAmount"
              value={formData.anticipatedAmount}
              onChange={handleInputChange}
              placeholder="Please Enter an Amount"
              className="flex-1 p-2 border border-gray-200 rounded-l-md text-sm"
            />
            <div className="relative">
              <select
                id="currency"
                name="currency"
                value={formData.currency}
                onChange={handleInputChange}
                className="p-2 border border-gray-200 border-l-0 rounded-r-md text-sm appearance-none bg-white pr-8 w-[80px]"
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                <ChevronDown size={16} />
              </div>
            </div>
          </div>
        </div>

        <div className="pt-4 flex gap-2">
          <button
            onClick={goToPreviousStep}
            className="bg-gray-200 text-gray-700 px-6 py-2 rounded-md flex-1 flex items-center justify-center"
          >
            <ArrowLeft size={16} className="mr-2" />
            <span>BACK</span>
          </button>
          <button
            onClick={goToNextStep}
            className="bg-[#6badc2] text-white px-6 py-2 rounded-md flex-1 flex items-center justify-center"
          >
            <span className="mr-2">NEXT</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

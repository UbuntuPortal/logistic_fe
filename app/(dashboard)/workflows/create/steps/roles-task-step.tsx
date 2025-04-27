"use client";

import type React from "react";

import { ArrowLeft, ArrowRight, ChevronDown } from "lucide-react";

interface RolesTaskStepProps {
  formData: {
    shipmentType: string;
    shipmentMode: string;
  };
  handleRadioChange: (name: string, value: string) => void;
  handleInputChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  goToNextStep: () => void;
  goToPreviousStep: () => void;
}

export default function RolesTaskStep({
  formData,
  handleRadioChange,
  // handleInputChange,
  goToNextStep,
  goToPreviousStep,
}: RolesTaskStepProps) {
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
          <label className="block text-sm font-medium mb-3">
            Shipment Type
          </label>
          <div className="flex gap-8">
            <label className="flex items-center gap-2 cursor-pointer">
              <div className="relative flex items-center">
                <input
                  type="radio"
                  className="sr-only"
                  name="shipmentType"
                  checked={formData.shipmentType === "import"}
                  onChange={() => handleRadioChange("shipmentType", "import")}
                />
                <div
                  className={`w-5 h-5 rounded-full border ${
                    formData.shipmentType === "import"
                      ? "border-[#6badc2]"
                      : "border-gray-300"
                  }`}
                >
                  {formData.shipmentType === "import" && (
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-[#6badc2]"></div>
                  )}
                </div>
              </div>
              <span>Import</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <div className="relative flex items-center">
                <input
                  type="radio"
                  className="sr-only"
                  name="shipmentType"
                  checked={formData.shipmentType === "export"}
                  onChange={() => handleRadioChange("shipmentType", "export")}
                />
                <div
                  className={`w-5 h-5 rounded-full border ${
                    formData.shipmentType === "export"
                      ? "border-[#6badc2]"
                      : "border-gray-300"
                  }`}
                >
                  {formData.shipmentType === "export" && (
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-[#6badc2]"></div>
                  )}
                </div>
              </div>
              <span>Export</span>
            </label>
          </div>
        </div>

        <div>
          <div className="relative">
            <select
              id="shipmentDuration"
              name="shipmentDuration"
              className="w-full p-2 border border-gray-200 rounded-md text-sm appearance-none bg-white pr-8"
            >
              <option value="" disabled selected>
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
          <label className="block text-sm font-medium mb-3">
            Shipment Mode
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <div className="relative flex items-center">
                <input
                  type="radio"
                  className="sr-only"
                  name="shipmentMode"
                  checked={formData.shipmentMode === "air"}
                  onChange={() => handleRadioChange("shipmentMode", "air")}
                />
                <div
                  className={`w-5 h-5 rounded-full border ${
                    formData.shipmentMode === "air"
                      ? "border-[#6badc2]"
                      : "border-gray-300"
                  }`}
                >
                  {formData.shipmentMode === "air" && (
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-[#6badc2]"></div>
                  )}
                </div>
              </div>
              <span>Air Freight</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <div className="relative flex items-center">
                <input
                  type="radio"
                  className="sr-only"
                  name="shipmentMode"
                  checked={formData.shipmentMode === "land"}
                  onChange={() => handleRadioChange("shipmentMode", "land")}
                />
                <div
                  className={`w-5 h-5 rounded-full border ${
                    formData.shipmentMode === "land"
                      ? "border-[#6badc2]"
                      : "border-gray-300"
                  }`}
                >
                  {formData.shipmentMode === "land" && (
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-[#6badc2]"></div>
                  )}
                </div>
              </div>
              <span>Land Freight</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <div className="relative flex items-center">
                <input
                  type="radio"
                  className="sr-only"
                  name="shipmentMode"
                  checked={formData.shipmentMode === "sea-fcl"}
                  onChange={() => handleRadioChange("shipmentMode", "sea-fcl")}
                />
                <div
                  className={`w-5 h-5 rounded-full border ${
                    formData.shipmentMode === "sea-fcl"
                      ? "border-[#6badc2]"
                      : "border-gray-300"
                  }`}
                >
                  {formData.shipmentMode === "sea-fcl" && (
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-[#6badc2]"></div>
                  )}
                </div>
              </div>
              <span>Sea Freight FCL</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <div className="relative flex items-center">
                <input
                  type="radio"
                  className="sr-only"
                  name="shipmentMode"
                  checked={formData.shipmentMode === "sea-lcl"}
                  onChange={() => handleRadioChange("shipmentMode", "sea-lcl")}
                />
                <div
                  className={`w-5 h-5 rounded-full border ${
                    formData.shipmentMode === "sea-lcl"
                      ? "border-[#6badc2]"
                      : "border-gray-300"
                  }`}
                >
                  {formData.shipmentMode === "sea-lcl" && (
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-[#6badc2]"></div>
                  )}
                </div>
              </div>
              <span>Sea Freight LCL</span>
            </label>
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

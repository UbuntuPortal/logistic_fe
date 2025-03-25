"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";

interface PublishStepProps {
  formData: {
    addons: {
      tracking: boolean;
      insurance: boolean;
      premiumSupport: boolean;
    };
  };
  handleCheckboxChange: (addon: string, checked: boolean) => void;
  goToNextStep: () => void;
  goToPreviousStep: () => void;
}

export default function PublishStep({
  formData,
  handleCheckboxChange,
  goToNextStep,
  goToPreviousStep,
}: PublishStepProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm p-6 border-2 border-[#6badc2]">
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
          <h3 className="text-base font-medium mb-4">Workflow Add-ons</h3>

          <div className="space-y-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <div className="relative flex items-center">
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={formData.addons.tracking}
                  onChange={(e) =>
                    handleCheckboxChange("tracking", e.target.checked)
                  }
                />
                <div
                  className={`w-5 h-5 rounded bg-[#e6f0f3] flex items-center justify-center ${
                    formData.addons.tracking
                      ? "border-[#6badc2]"
                      : "border-gray-300"
                  }`}
                >
                  {formData.addons.tracking && (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#6badc2"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  )}
                </div>
              </div>
              <span>Tracking Feature</span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <div className="relative flex items-center">
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={formData.addons.insurance}
                  onChange={(e) =>
                    handleCheckboxChange("insurance", e.target.checked)
                  }
                />
                <div
                  className={`w-5 h-5 rounded bg-[#e6f0f3] flex items-center justify-center ${
                    formData.addons.insurance
                      ? "border-[#6badc2]"
                      : "border-gray-300"
                  }`}
                >
                  {formData.addons.insurance && (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#6badc2"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  )}
                </div>
              </div>
              <span>Insurance</span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <div className="relative flex items-center">
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={formData.addons.premiumSupport}
                  onChange={(e) =>
                    handleCheckboxChange("premiumSupport", e.target.checked)
                  }
                />
                <div
                  className={`w-5 h-5 rounded bg-[#e6f0f3] flex items-center justify-center ${
                    formData.addons.premiumSupport
                      ? "border-[#6badc2]"
                      : "border-gray-300"
                  }`}
                >
                  {formData.addons.premiumSupport && (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#6badc2"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  )}
                </div>
              </div>
              <span>Premium Support</span>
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

"use client";

import type React from "react";

import { ArrowRight } from "lucide-react";

interface DescriptionStepProps {
  formData: {
    workflowName: string;
    workflowDescription: string;
  };
  handleInputChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => void;
  goToNextStep: () => void;
}

export default function DescriptionStep({
  formData,
  handleInputChange,
  goToNextStep,
}: DescriptionStepProps) {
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
            htmlFor="workflowName"
            className="block text-sm font-medium mb-2"
          >
            Workflow name
          </label>
          <input
            type="text"
            id="workflowName"
            name="workflowName"
            value={formData.workflowName}
            onChange={handleInputChange}
            placeholder="Please Enter"
            className="w-full p-2 border border-gray-200 rounded-md text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="workflowDescription"
            className="block text-sm font-medium mb-2"
          >
            Workflow Description
          </label>
          <textarea
            id="workflowDescription"
            name="workflowDescription"
            value={formData.workflowDescription}
            onChange={handleInputChange}
            placeholder="Please Enter"
            rows={5}
            className="w-full p-2 border border-gray-200 rounded-md text-sm"
          />
        </div>

        <div className="pt-4">
          <button
            onClick={goToNextStep}
            className="bg-[#6badc2] text-white px-6 py-2 rounded-md w-full flex items-center justify-center"
          >
            <span className="mr-2">NEXT</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

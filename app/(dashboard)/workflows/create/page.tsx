"use client";

import type React from "react";

import { useState } from "react";

// Step components
import DescriptionStep from "./steps/description-step";
import UsersStep from "./steps/user-step";
import RolesTaskStep from "./steps/roles-task-step";
import PublishStep from "./steps/publish-step";

export default function WorkflowCreation() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    // Step 1
    workflowName: "",
    workflowDescription: "",

    // Step 2
    shipmentDuration: "",
    anticipatedAmount: "",
    currency: "USD",

    // Step 3
    shipmentType: "export",
    shipmentMode: "air",

    // Step 4
    addons: {
      tracking: true,
      insurance: false,
      premiumSupport: true,
    },
  });

  const totalSteps = 4;

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRadioChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (addon: string, checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      addons: {
        ...prev.addons,
        [addon]: checked,
      },
    }));
  };

  const goToNextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const goToPreviousStep = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <DescriptionStep
            formData={formData}
            handleInputChange={handleInputChange}
            goToNextStep={goToNextStep}
          />
        );
      case 2:
        return (
          <UsersStep
            formData={formData}
            handleInputChange={handleInputChange}
            goToNextStep={goToNextStep}
            goToPreviousStep={goToPreviousStep}
          />
        );
      case 3:
        return (
          <RolesTaskStep
            formData={formData}
            handleRadioChange={handleRadioChange}
            handleInputChange={handleInputChange}
            goToNextStep={goToNextStep}
            goToPreviousStep={goToPreviousStep}
          />
        );
      case 4:
        return (
          <PublishStep
            formData={formData}
            handleCheckboxChange={handleCheckboxChange}
            goToNextStep={goToNextStep}
            goToPreviousStep={goToPreviousStep}
          />
        );
      default:
        return <div>Step not found</div>;
    }
  };

  return (
    <div className="min-h-screen bg-[#e6f0f3]">
      {/* Header */}
      {/* <header className="bg-[#6badc2] p-4">
        <div className="container mx-auto">
          <div className="flex items-center">
            <img
              src="/placeholder.svg?height=30&width=30"
              alt="Ubustu Logo"
              width={30}
              height={30}
              className="mr-2"
            />
            <span className="text-white font-medium">ubustu</span>
          </div>
        </div>
      </header> */}
      {/* Main Content */}
      <main className="container mx-auto py-8 px-4">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold mb-1">Create New Workflow</h1>
          <p className="text-sm text-gray-600">Add new diagram workflow</p>
        </div>

        {/* Progress Steps */}
        <div className="max-w-2xl mx-auto mb-8">
          <div className="flex justify-center items-center mb-2">
            {Array.from({ length: totalSteps }).map((_, index) => (
              <>
                <div
                  key={`step-${index + 1}`}
                  className={`w-8 h-8 rounded-full ${
                    index + 1 <= currentStep ? "bg-[#6badc2]" : "bg-gray-300"
                  } flex items-center justify-center cursor-pointer`}
                  onClick={() => setCurrentStep(index + 1)}
                >
                  <div className="w-2 h-2 rounded-full bg-white"></div>
                </div>
                {index < totalSteps - 1 && (
                  <div
                    key={`line-${index + 1}`}
                    className={`flex-1 h-[2px] ${
                      index + 1 < currentStep ? "bg-[#6badc2]" : "bg-gray-300"
                    }`}
                  ></div>
                )}
              </>
            ))}
          </div>

          {/* Step Labels */}
          <div className="flex justify-between text-xs text-gray-600">
            <div
              className="flex flex-col items-center w-1/4 cursor-pointer"
              onClick={() => setCurrentStep(1)}
            >
              <div
                className={`w-8 h-8 ${
                  currentStep >= 1 ? "bg-[#e8f5ec]" : "bg-[#e6f0f3]"
                } rounded-full flex items-center justify-center mb-1`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke={currentStep >= 1 ? "#4caf50" : "#6badc2"}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                  <line x1="8" y1="12" x2="16" y2="12"></line>
                  <line x1="8" y1="8" x2="16" y2="8"></line>
                  <line x1="8" y1="16" x2="12" y2="16"></line>
                </svg>
              </div>
              <span>Description</span>
            </div>
            <div
              className="flex flex-col items-center w-1/4 cursor-pointer"
              onClick={() => setCurrentStep(2)}
            >
              <div
                className={`w-8 h-8 ${
                  currentStep >= 2 ? "bg-[#e8f5ec]" : "bg-[#e6f0f3]"
                } rounded-full flex items-center justify-center mb-1`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke={currentStep >= 2 ? "#4caf50" : "#6badc2"}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
              </div>
              <span>Users</span>
            </div>
            <div
              className="flex flex-col items-center w-1/4 cursor-pointer"
              onClick={() => setCurrentStep(3)}
            >
              <div
                className={`w-8 h-8 ${
                  currentStep >= 3 ? "bg-[#e8f5ec]" : "bg-[#e6f0f3]"
                } rounded-full flex items-center justify-center mb-1`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke={currentStep >= 3 ? "#4caf50" : "#6badc2"}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                  <circle cx="8.5" cy="7" r="4"></circle>
                  <line x1="20" y1="8" x2="20" y2="14"></line>
                  <line x1="23" y1="11" x2="17" y2="11"></line>
                </svg>
              </div>
              <span>Roles & Task</span>
            </div>
            <div
              className="flex flex-col items-center w-1/4 cursor-pointer"
              onClick={() => setCurrentStep(4)}
            >
              <div
                className={`w-8 h-8 ${
                  currentStep >= 4 ? "bg-[#e8f5ec]" : "bg-[#e6f0f3]"
                } rounded-full flex items-center justify-center mb-1`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke={currentStep >= 4 ? "#4caf50" : "#6badc2"}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
              </div>
              <span>Publish</span>
            </div>
          </div>
        </div>

        {/* Form Card */}
        <div className="max-w-md mx-auto">{renderStep()}</div>
      </main>
    </div>
  );
}

import React from "react";
import { FaTruck, FaMoneyBillWave, FaRegCheckCircle } from "react-icons/fa";

interface Step {
  label: string;
  category?: string;
  amount?: string;
  duration?: string;
  provider?: string;
}

interface StepListProps {
  steps: Step[];
}

export const StepList: React.FC<StepListProps> = ({ steps }) => (
  <div className="space-y-4 mt-2 w-full flex flex-col items-center">
    {steps.length === 0 ? (
      <div className="text-gray-400 text-sm mb-2">No steps available.</div>
    ) : (
      steps.map((step, idx) => (
        <div
          key={step.label + idx}
          className="flex items-center gap-4 p-4 rounded border border-gray-100 bg-white w-full max-w-md shadow-md hover:shadow-lg transition-all"
        >
          <div className="flex flex-col items-center justify-center">
            {step.category ? (
              <FaMoneyBillWave className="text-green-500 text-2xl mb-1" />
            ) : (
              <FaTruck className="text-blue-500 text-2xl mb-1" />
            )}
            <FaRegCheckCircle className="text-gray-300 text-lg" />
          </div>
          <div className="flex-1 text-left">
            <div className="font-bold text-gray-800 text-base">
              {step.label}
            </div>
            {step.category && (
              <div className="text-sm text-gray-600">
                Category: <span className="font-mono">{step.category}</span>
              </div>
            )}
            {step.amount && (
              <div className="text-sm text-gray-600">
                Amount: <span className="font-mono">{step.amount}</span>
              </div>
            )}
            {step.provider && !step.category && (
              <div className="text-sm text-gray-600">
                Provider: <span className="font-mono">{step.provider}</span>
              </div>
            )}
            {step.duration && !step.amount && (
              <div className="text-sm text-gray-600">
                Duration: <span className="font-mono">{step.duration}</span>
              </div>
            )}
          </div>
        </div>
      ))
    )}
  </div>
);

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
  onStepClick?: (step: Step) => void;
}

export const StepList: React.FC<StepListProps> = ({ steps, onStepClick }) => (
  <div className="flex w-full flex-col items-center space-y-4">
    {steps.length === 0 ? (
      <div className="mb-2 text-sm text-gray-400">No steps available.</div>
    ) : (
      steps.map((step, idx) => (
        <div
          key={step.label + idx}
          className="flex w-full max-w-md cursor-pointer items-center gap-4 rounded border border-gray-100 bg-white px-4 py-2 shadow-md transition-all hover:shadow-lg"
          onClick={() => onStepClick?.(step)}
        >
          <div className="flex flex-col items-center justify-center">
            {step.category ? (
              <FaMoneyBillWave className="mb-1 text-2xl text-green-500" />
            ) : (
              <FaTruck className="mb-1 text-2xl text-blue-500" />
            )}
            <FaRegCheckCircle className="text-lg text-gray-300" />
          </div>
          <div className="flex-1 text-left">
            <div className="text-base font-medium text-gray-800">
              {step.label}
            </div>
            {step.category && (
              <div className="text-sm text-gray-600">
                Category: <span className="">{step.category}</span>
              </div>
            )}
            {step.amount && (
              <div className="text-sm text-gray-600">
                Amount: <span className="">{step.amount}</span>
              </div>
            )}
            {step.provider && !step.category && (
              <div className="text-sm text-gray-600">
                Provider: <span className="">{step.provider}</span>
              </div>
            )}
            {step.duration && !step.amount && (
              <div className="text-sm text-gray-600">
                Duration: <span className="">{step.duration}</span>
              </div>
            )}
          </div>
        </div>
      ))
    )}
  </div>
);

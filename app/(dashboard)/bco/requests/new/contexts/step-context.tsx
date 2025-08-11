"use client";

import { createContext, ReactNode, useContext, useState } from "react";

// Context interface
interface StepContextType {
  currentStep: number;
  setCurrentStep: (step: number) => void;
  stepValidation: boolean[];
  setStepValidation: (stepIndex: number, isValid: boolean) => void;
  canNavigateToStep: (stepIndex: number) => boolean;
  totalSteps: number;
}

// Create context
const StepContext = createContext<StepContextType | undefined>(undefined);

// Custom hook to use the context
export const useStepContext = () => {
  const context = useContext(StepContext);
  if (!context) {
    throw new Error("useStepContext must be used within a StepProvider");
  }
  return context;
};

// Provider props interface
interface StepProviderProps {
  children: ReactNode;
  totalSteps: number;
  initialStep?: number;
}

// Provider component
export function StepProvider({
  children,
  totalSteps,
  initialStep = 0,
}: StepProviderProps) {
  const [currentStep, setCurrentStep] = useState(initialStep);
  const [stepValidation, setStepValidationState] = useState<boolean[]>(
    new Array(totalSteps).fill(false)
  );

  const setStepValidation = (stepIndex: number, isValid: boolean) => {
    setStepValidationState(prev => {
      const newValidation = [...prev];
      newValidation[stepIndex] = isValid;
      return newValidation;
    });
  };

  const canNavigateToStep = (stepIndex: number) => {
    // Can always go to first step
    if (stepIndex === 0) return true;

    // Can navigate to a step if all previous steps are valid
    for (let i = 0; i < stepIndex; i++) {
      if (!stepValidation[i]) return false;
    }
    return true;
  };

  const contextValue: StepContextType = {
    currentStep,
    setCurrentStep,
    stepValidation,
    setStepValidation,
    canNavigateToStep,
    totalSteps,
  };

  return (
    <StepContext.Provider value={contextValue}>{children}</StepContext.Provider>
  );
}

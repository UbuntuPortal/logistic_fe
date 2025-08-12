"use client";

import { createContext, ReactNode, useContext, useState } from "react";

interface StepContextType {
  currentStep: number;
  setCurrentStep: (step: number) => void;
  stepValidation: boolean[];
  setStepValidation: (stepIndex: number, isValid: boolean) => void;
  canNavigateToStep: (stepIndex: number) => boolean;
  totalSteps: number;
}

const StepContext = createContext<StepContextType | undefined>(undefined);

export const useStepContext = () => {
  const context = useContext(StepContext);
  if (!context) {
    throw new Error("useStepContext must be used within a StepProvider");
  }
  return context;
};

interface StepProviderProps {
  children: ReactNode;
  totalSteps: number;
  initialStep?: number;
}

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
    if (stepIndex === 0) return true;
    for (let i = 0; i < stepIndex; i++) {
      if (!stepValidation[i]) return false;
    }
    return true;
  };

  return (
    <StepContext.Provider
      value={{
        currentStep,
        setCurrentStep,
        stepValidation,
        setStepValidation,
        canNavigateToStep,
        totalSteps,
      }}
    >
      {children}
    </StepContext.Provider>
  );
}

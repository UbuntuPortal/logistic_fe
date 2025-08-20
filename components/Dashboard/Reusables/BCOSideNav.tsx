import { LucideIcon } from "lucide-react";
import React from "react";

// Define the step interface
interface Step {
  id: number;
  title: string;
  icon: LucideIcon;
}

interface BCOSideNavProps {
  header: string;
  desc: string;
  currentStep: number;
  setCurrentStep: (step: number) => void;
  steps: Step[];
}

const BCOSideNav = ({
  header,
  desc,
  currentStep,
  setCurrentStep,
  steps,
}: BCOSideNavProps) => {
  return (
    <div
      className="inset-0 flex h-[90vh] w-[500px] justify-center bg-[#000000]/40 bg-cover bg-center py-4 text-white md:py-20"
      style={{
        backgroundImage: `url(/96358ff10bd8de071032dbafe45d3a20.png)`,
      }}
    >
      <div>
        <h1 className="text-2xl font-bold underline">{header}</h1>
        <h6 className="font-Be_Vietnam_Pro mt-2 text-xs font-normal">{desc}</h6>
        <div className="my-8 flex items-center gap-3 text-left md:my-16">
          <div className="flex h-auto w-1 flex-col rounded-full border-none">
            {steps.map(step => (
              <div
                key={`progress-${step.id}`}
                className={`h-8 ${
                  currentStep === step.id ? "bg-[#A5C4D4]" : "bg-white"
                }`}
              ></div>
            ))}
          </div>
          <div className="font-Be_Vietnam_Pro flex flex-col items-start gap-3">
            {steps.map(step => {
              const Icon = step.icon;
              return (
                <div
                  key={`step-${step.id}`}
                  className={`flex cursor-pointer items-center gap-1 ${
                    currentStep === step.id ? "text-white" : "text-[#969BA0]"
                  }`}
                  onClick={() => setCurrentStep(step.id)}
                >
                  <Icon
                    size={15}
                    color={currentStep === step.id ? "#FFF" : "#969BA0"}
                  />
                  <h6 className="text-xs font-normal">{step.title}</h6>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BCOSideNav;

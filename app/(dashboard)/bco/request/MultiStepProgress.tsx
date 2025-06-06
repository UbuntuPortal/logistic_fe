import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

type Step = {
  id: string;
  title: string;
};

type MultiStepProgressProps = {
  steps: Step[];
  currentStep: number;
};

export function MultiStepProgress({
  steps,
  currentStep,
}: MultiStepProgressProps) {
  return (
    <div className="flex justify-between">
      {steps.map((step, index) => (
        <div
          key={step.id}
          className="relative flex flex-col items-center flex-1"
        >
          <div
            className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center border-2 text-xs font-medium transition-colors duration-300",
              currentStep > index
                ? "bg-primary text-primary-foreground border-primary"
                : currentStep === index
                ? "border-primary text-primary"
                : "border-muted-foreground text-muted-foreground"
            )}
          >
            {currentStep > index ? <Check className="h-4 w-4" /> : index + 1}
          </div>
          <span
            className={cn(
              "text-xs mt-1 hidden sm:block font-medium transition-colors duration-300",
              currentStep >= index ? "text-primary" : "text-muted-foreground"
            )}
          >
            {step.title}
          </span>
          {/* Progress Line */}
          {index < steps.length - 1 && (
            <div className="absolute top-4 left-1/2 w-full h-0.5 bg-muted-foreground -z-10" />
          )}
        </div>
      ))}
    </div>
  );
}

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

type Step = {
  id: string;
  title: string;
};

type ProgressIndicatorProps = {
  steps: Step[];
  currentStep: number;
};

export function ProgressIndicator({
  steps,
  currentStep,
}: ProgressIndicatorProps) {
  return (
    <div className="mb-4 mt-4 flex justify-between">
      {steps.map((step, index) => (
        <div
          key={step.id}
          className="relative flex flex-1 flex-col items-center"
        >
          <div
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-medium",
              currentStep > index
                ? "border-primary bg-primary text-primary-foreground"
                : currentStep === index
                  ? "border-primary text-primary"
                  : "border-muted-foreground text-muted-foreground"
            )}
          >
            {currentStep > index ? <Check className="h-4 w-4" /> : index + 1}
          </div>
          <span
            className={cn(
              "mt-1 hidden text-xs sm:block",
              currentStep >= index
                ? "font-medium text-primary"
                : "text-muted-foreground"
            )}
          >
            {step.title}
          </span>
          {index < steps.length - 1 && (
            <div
              className="absolute left-1/2 top-4 h-0.5 w-full bg-muted-foreground"
              style={{ transform: "translateX(0%)" }}
            />
          )}
        </div>
      ))}
    </div>
  );
}

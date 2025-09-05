"use client";

import { ReactNode, useState } from "react";
import {
  ArrowLeft,
  Check,
  FileText,
  Menu,
  Package,
  Settings,
  Ship,
  Upload,
  Users,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { StepProvider, useStepContext } from "@/components/shared/StepContext";

// All possible steps
const allSteps = [
  {
    id: "upload",
    title: "Upload Document",
    icon: Upload,
    description: "Upload required documents",
    step: 0,
  },
  {
    id: "request",
    title: "Request Info",
    icon: FileText,
    description: "Provide shipment details",
    step: 1,
  },
  {
    id: "commodity",
    title: "Commodity Info",
    icon: Package,
    description: "Add commodity information",
    step: 2,
  },
  {
    id: "shipping",
    title: "Shipping Info",
    icon: Ship,
    description: "Specify shipping details",
    step: 3,
  },
  {
    id: "service",
    title: "Service Info",
    icon: Settings,
    description: "Select required services",
    step: 4,
  },
  {
    id: "selectFF",
    title: "FF Selection",
    icon: Users,
    description: "Choose freight forwarder",
    step: 5,
  },
];

interface RequestCreationLayoutProps {
  children: ReactNode;
}

// Inner layout component that uses the context
function RequestCreationLayoutInner({ children }: RequestCreationLayoutProps) {
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const {
    currentStep,
    stepValidation,
    canNavigateToStep,
    hasUploadedFiles,
    isManualFlow,
  } = useStepContext();

  // Get visible steps based on flow state and current position
  const getVisibleSteps = () => {
    // Initial state: only show upload step
    if (!hasUploadedFiles && !isManualFlow) {
      return [allSteps[0]]; // Only upload step
    }

    // Fast track flow: show upload + FF selection
    if (hasUploadedFiles && !isManualFlow) {
      return [allSteps[0], allSteps[5]]; // Upload + FF Selection
    }

    // Manual flow: show steps progressively (current + previous)
    if (isManualFlow) {
      // Show steps up to current step + 1 (to see next step)
      return allSteps.slice(0, Math.min(currentStep + 2, allSteps.length));
    }

    return [allSteps[0]]; // Fallback
  };

  // Get dynamic total steps
  const getDynamicTotalSteps = () => {
    if (!hasUploadedFiles && !isManualFlow) return 1;
    if (hasUploadedFiles && !isManualFlow) return 2;
    return allSteps.length;
  };

  // Get display step number
  const getDisplayStepNumber = () => {
    if (!hasUploadedFiles && !isManualFlow) return 1;
    if (hasUploadedFiles && !isManualFlow) {
      return currentStep === 0 ? 1 : 2;
    }
    return currentStep + 1;
  };

  const getStepStatus = (stepIndex: number) => {
    if (stepIndex < currentStep && stepValidation[stepIndex]) {
      return "completed";
    } else if (stepIndex === currentStep) {
      return "current";
    } else if (canNavigateToStep(stepIndex)) {
      return "available";
    } else {
      return "disabled";
    }
  };

  const SidebarContent = () => (
    <>
      {/* Header */}
      <div className="border-b border-gray-200 p-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.back()}
          className="mb-4 flex items-center gap-2 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Go Back
        </Button>
        <div>
          <h1 className="text-xl font-semibold text-gray-900">
            Create a request
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Initiate a new shipment request
          </p>
        </div>
      </div>

      {/* Step Navigation */}
      <div className="p-6">
        <nav className="space-y-2">
          {getVisibleSteps().map(step => {
            const actualStepIndex = step.step;
            const status = getStepStatus(actualStepIndex);
            const Icon = step.icon;

            return (
              <button
                key={step.id}
                onClick={() => canNavigateToStep(actualStepIndex)}
                disabled={status === "disabled"}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg p-3 text-left transition-colors",
                  {
                    "bg-primary text-primary-foreground": status === "current",
                    "bg-primary/10 text-primary hover:bg-primary/20":
                      status === "completed",
                    "text-gray-600 hover:bg-gray-100 hover:text-gray-900":
                      status === "available",
                    "cursor-not-allowed text-gray-400": status === "disabled",
                  }
                )}
              >
                <div
                  className={cn(
                    "flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full border-2",
                    {
                      "border-primary-foreground bg-primary-foreground text-primary":
                        status === "current",
                      "border-primary bg-primary text-primary-foreground":
                        status === "completed",
                      "border-gray-300": status === "available",
                      "border-gray-200": status === "disabled",
                    }
                  )}
                >
                  {status === "completed" ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Icon className="h-4 w-4" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div
                    className={cn("text-sm font-medium", {
                      "text-primary-foreground": status === "current",
                      "text-primary": status === "completed",
                    })}
                  >
                    {step.title}
                  </div>
                  <div
                    className={cn("mt-0.5 truncate text-xs", {
                      "text-primary-foreground/80": status === "current",
                      "text-primary/70": status === "completed",
                      "text-gray-500": status === "available",
                      "text-gray-400": status === "disabled",
                    })}
                  >
                    {step.description}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer */}
      <div className="border-t border-gray-200 p-6">
        <div className="text-xs text-gray-500">
          Step {getDisplayStepNumber()} of {getDynamicTotalSteps()}
        </div>
        <div className="mt-2 h-2 w-full rounded-full bg-gray-200">
          <div
            className="h-2 rounded-full bg-primary transition-all duration-300"
            style={{
              width: `${(getDisplayStepNumber() / getDynamicTotalSteps()) * 100}%`,
            }}
          />
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Header */}
      <div className="border-b border-gray-200 bg-white p-4 lg:hidden">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="font-semibold text-gray-900">Create Shipment</h1>
              <p className="text-xs text-gray-500">
                Step {getDisplayStepNumber()} of {getDynamicTotalSteps()}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.back()}
            className="p-2"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Mobile Progress Bar */}
        <div className="mt-3 h-1.5 w-full rounded-full bg-gray-200">
          <div
            className="h-1.5 rounded-full bg-primary transition-all duration-300"
            style={{
              width: `${(getDisplayStepNumber() / getDynamicTotalSteps()) * 100}%`,
            }}
          />
        </div>
      </div>

      {/* Mobile Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/20"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="relative flex w-80 flex-col bg-white shadow-xl">
            <div className="flex items-center justify-between border-b p-4">
              <h2 className="font-semibold">Navigation</h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-2"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <SidebarContent />
            </div>
          </div>
        </div>
      )}

      <div className="flex">
        {/* Desktop Sidebar */}
        <div className="hidden w-80 flex-col lg:flex">
          <SidebarContent />
        </div>

        {/* Main Content */}
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Content Area */}
          <div className="flex-1 overflow-y-auto">
            <div className="mx-auto p-4 lg:p-8">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Main layout component that provides the context
export default function RequestCreationLayout({
  children,
}: RequestCreationLayoutProps) {
  return (
    <StepProvider totalSteps={allSteps.length} initialStep={0}>
      <RequestCreationLayoutInner>{children}</RequestCreationLayoutInner>
    </StepProvider>
  );
}

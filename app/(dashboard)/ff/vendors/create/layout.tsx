"use client";

import { ReactNode, useState } from "react";
import { ArrowLeft, Check, Building2, CreditCard, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { StepProvider, useStepContext } from "@/components/shared/StepContext";

// Step configuration for vendor creation
const steps = [
  {
    id: "details",
    title: "Vendor Details",
    icon: Building2,
    description: "Basic vendor information",
  },
  {
    id: "payment",
    title: "Payment Info",
    icon: CreditCard,
    description: "Payment terms & banking",
  },
];

interface VendorCreationLayoutProps {
  children: ReactNode;
}

// Inner layout component that uses the context
function VendorCreationLayoutInner({ children }: VendorCreationLayoutProps) {
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { currentStep, stepValidation, canNavigateToStep, totalSteps } =
    useStepContext();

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
          onClick={() => router.push("/ff/vendors")}
          className="mb-4 flex items-center gap-2 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Vendors
        </Button>
        <div>
          <h1 className="text-xl font-semibold text-gray-900">
            Create New Vendor
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Add a new vendor to your logistics network
          </p>
        </div>
      </div>

      {/* Step Navigation */}
      <div className="p-6">
        <nav className="space-y-2">
          {steps.map((step, index) => {
            const status = getStepStatus(index);
            const Icon = step.icon;

            return (
              <button
                key={step.id}
                onClick={() => canNavigateToStep(index)}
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
          Step {currentStep + 1} of {totalSteps}
        </div>
        <div className="mt-2 h-2 w-full rounded-full bg-gray-200">
          <div
            className="h-2 rounded-full bg-primary transition-all duration-300"
            style={{
              width: `${((currentStep + 1) / totalSteps) * 100}%`,
            }}
          />
        </div>
      </div>
    </>
  );

  return (
    <div className="p-6">
      {/* Page Header */}
      <div className="mb-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/ff/vendors")}
          className="mb-4 flex items-center gap-2 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Vendors
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Create New Vendor
          </h1>
          <p className="mt-1 text-gray-600">
            Add a new vendor to your logistics network
          </p>
        </div>
      </div>

      {/* Mobile Step Navigation */}
      <div className="mb-6 lg:hidden">
        <Button
          variant="outline"
          onClick={() => setIsMobileMenuOpen(true)}
          className="w-full justify-between"
        >
          <span>
            Step {currentStep + 1} of {totalSteps}
          </span>
          <Menu className="h-4 w-4" />
        </Button>

        {/* Progress Bar */}
        <div className="mt-3 h-2 w-full rounded-full bg-gray-200">
          <div
            className="h-2 rounded-full bg-primary transition-all duration-300"
            style={{
              width: `${((currentStep + 1) / totalSteps) * 100}%`,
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
              <h2 className="font-semibold">Steps</h2>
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
              <div className="p-4">
                <nav className="space-y-2">
                  {steps.map((step, index) => {
                    const status = getStepStatus(index);
                    const Icon = step.icon;

                    return (
                      <button
                        key={step.id}
                        onClick={() => {
                          canNavigateToStep(index);
                          setIsMobileMenuOpen(false);
                        }}
                        disabled={status === "disabled"}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-lg p-3 text-left transition-colors",
                          {
                            "bg-primary text-primary-foreground":
                              status === "current",
                            "bg-primary/10 text-primary hover:bg-primary/20":
                              status === "completed",
                            "text-gray-600 hover:bg-gray-100 hover:text-gray-900":
                              status === "available",
                            "cursor-not-allowed text-gray-400":
                              status === "disabled",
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
                              "text-primary-foreground/80":
                                status === "current",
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
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-8">
        {/* Desktop Step Navigation */}
        <div className="hidden w-80 flex-shrink-0 lg:block">
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <h3 className="mb-4 font-medium text-gray-900">Progress</h3>
            <nav className="space-y-2">
              {steps.map((step, index) => {
                const status = getStepStatus(index);
                const Icon = step.icon;

                return (
                  <button
                    key={step.id}
                    onClick={() => canNavigateToStep(index)}
                    disabled={status === "disabled"}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg p-3 text-left transition-colors",
                      {
                        "bg-primary text-primary-foreground":
                          status === "current",
                        "bg-primary/10 text-primary hover:bg-primary/20":
                          status === "completed",
                        "text-gray-600 hover:bg-gray-100 hover:text-gray-900":
                          status === "available",
                        "cursor-not-allowed text-gray-400":
                          status === "disabled",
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

            {/* Progress Footer */}
            <div className="mt-6 border-t border-gray-200 pt-4">
              <div className="text-xs text-gray-500">
                Step {currentStep + 1} of {totalSteps}
              </div>
              <div className="mt-2 h-2 w-full rounded-full bg-gray-200">
                <div
                  className="h-2 rounded-full bg-primary transition-all duration-300"
                  style={{
                    width: `${((currentStep + 1) / totalSteps) * 100}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}

// Main layout component that provides the context
export default function VendorCreationLayout({
  children,
}: VendorCreationLayoutProps) {
  return (
    <StepProvider totalSteps={2}>
      <VendorCreationLayoutInner>{children}</VendorCreationLayoutInner>
    </StepProvider>
  );
}

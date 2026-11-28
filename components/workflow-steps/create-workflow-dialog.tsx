"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, ArrowLeft, Check } from "lucide-react";
import { useWorkflowForm } from "@/hooks/use-workflow-form";
import { DescriptionStep } from "./description-step";
import { ShipmentStep } from "./shipment-step";
import { ModeTypeStep } from "./mode-type-step";
import { AddonStep } from "./addon-step";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

const WORKFLOW_STEPS = [
  { id: "description", label: "Description", title: "Workflow Details" },
  { id: "shipment", label: "Shipment", title: "Shipment Information" },
  { id: "mode-type", label: "Mode & Type", title: "Shipment Mode & Type" },
  { id: "addons", label: "Add-ons", title: "Additional Services" },
];

interface CreateWorkflowDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  requestId?: string;
  bcoName?: string;
  onSuccess?: () => void;
}

export function CreateWorkflowDialog({
  open,
  onOpenChange,
  requestId,
  bcoName,
  onSuccess,
}: CreateWorkflowDialogProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [createdWorkflowId, setCreatedWorkflowId] = useState<string | null>(
    null
  );
  const [postCreateModalOpen, setPostCreateModalOpen] = useState(false);
  const { formData, updateFormData, submitWorkflow, isSubmitting, resetForm } =
    useWorkflowForm();
  const router = useRouter();

  useEffect(() => {
    if (bcoName && formData.bco_name !== bcoName) {
      updateFormData("bco_name", bcoName);
    }
  }, [bcoName, formData.bco_name, updateFormData]);

  const handleNext = () => {
    if (currentStep < WORKFLOW_STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    const result = await submitWorkflow(requestId);
    if (result && typeof result === "object" && "id" in result) {
      setCreatedWorkflowId(result.id);
      onOpenChange(false);
      setPostCreateModalOpen(true);
      setCurrentStep(0);
      toast("Workflow has been created", {
        description: `${new Date().toLocaleDateString()}`,
      });
      if (onSuccess) {
        onSuccess();
      }
    } else {
      console.log("failed");
    }
  };

  const handleDialogClose = (newOpen: boolean) => {
    onOpenChange(newOpen);
    if (!newOpen) {
      setCurrentStep(0);
      resetForm();
    }
  };

  const handleAddFinanceStep = () => {
    if (!createdWorkflowId) return;
    try {
      sessionStorage.setItem(
        "openWorkflowAdd",
        JSON.stringify({ workflowId: createdWorkflowId, tab: "finance" })
      );
    } catch {
      // ignore
    }
    router.push(`/ff/workflow/${createdWorkflowId}?tab=finance&openAdd=true`);
    setPostCreateModalOpen(false);
  };

  const handleAddLogisticsStep = () => {
    if (!createdWorkflowId) return;
    try {
      sessionStorage.setItem(
        "openWorkflowAdd",
        JSON.stringify({ workflowId: createdWorkflowId, tab: "logistic" })
      );
    } catch {}
    router.push(`/ff/workflow/${createdWorkflowId}?tab=logistic&openAdd=true`);
    setPostCreateModalOpen(false);
  };

  const handleSkipAndView = () => {
    if (!createdWorkflowId) return;
    router.push(`/ff/workflow/${createdWorkflowId}`);
    setPostCreateModalOpen(false);
  };

  const isLastStep = currentStep === WORKFLOW_STEPS.length - 1;
  const isFirstStep = currentStep === 0;

  return (
    <>
      <Dialog open={open} onOpenChange={handleDialogClose}>
        <DialogContent className="max-h-[95vh] w-[95vw] max-w-2xl overflow-y-auto p-4 sm:p-6">
          <DialogHeader className="space-y-2">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <DialogTitle className="text-lg sm:text-xl">
                  {WORKFLOW_STEPS[currentStep].title}
                </DialogTitle>
                <DialogDescription className="text-sm">
                  Create a new shipment workflow
                </DialogDescription>
              </div>
              <Badge variant="secondary" className="w-fit text-xs">
                Step {currentStep + 1} of {WORKFLOW_STEPS.length}
              </Badge>
            </div>
          </DialogHeader>

          <div className="space-y-6">
            {/* Progress Indicator */}
            <div className="space-y-4">
              {/* Mobile Progress Bar */}
              <div className="sm:hidden">
                <div className="mb-2 flex justify-between text-xs text-gray-500">
                  <span>Step {currentStep + 1}</span>
                  <span>{WORKFLOW_STEPS.length} steps</span>
                </div>
                <div className="h-2 w-full rounded-full bg-gray-200">
                  <div
                    className="h-2 rounded-full bg-blue-600 transition-all duration-300"
                    style={{
                      width: `${
                        ((currentStep + 1) / WORKFLOW_STEPS.length) * 100
                      }%`,
                    }}
                  />
                </div>
                <p className="mt-2 text-center text-sm font-medium">
                  {WORKFLOW_STEPS[currentStep].label}
                </p>
              </div>

              {/* Desktop Progress Indicator */}
              <div className="hidden items-center justify-between sm:flex">
                {WORKFLOW_STEPS.map((step, index) => (
                  <div key={step.id} className="flex items-center">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium ${
                        index < currentStep
                          ? "bg-green-100 text-green-700"
                          : index === currentStep
                            ? "bg-primary/20 text-primary"
                            : "bg-gray-100 text-gray-400"
                      }`}
                    >
                      {index < currentStep ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        index + 1
                      )}
                    </div>
                    <span
                      className={`ml-2 text-sm ${
                        index <= currentStep ? "text-gray-900" : "text-gray-400"
                      }`}
                    >
                      {step.label}
                    </span>
                    {index < WORKFLOW_STEPS.length - 1 && (
                      <div
                        className={`mx-4 h-px w-8 ${
                          index < currentStep ? "bg-green-200" : "bg-gray-200"
                        }`}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Step Content */}
            <div className="min-h-[250px] sm:min-h-[300px]">
              {currentStep === 0 && (
                <DescriptionStep
                  formData={formData}
                  updateFormData={updateFormData}
                  requestId={requestId}
                />
              )}
              {currentStep === 1 && (
                <ShipmentStep
                  formData={formData}
                  updateFormData={updateFormData}
                />
              )}
              {currentStep === 2 && (
                <ModeTypeStep
                  formData={formData}
                  updateFormData={updateFormData}
                />
              )}
              {currentStep === 3 && (
                <AddonStep
                  formData={formData}
                  updateFormData={updateFormData}
                />
              )}
            </div>

            {/* Navigation Buttons */}
            <div className="flex flex-col justify-between gap-3 border-t pt-4 sm:flex-row sm:gap-0">
              <Button
                variant="outline"
                onClick={handlePrevious}
                disabled={isFirstStep}
                className="order-2 w-full sm:order-1 sm:w-auto"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Previous
              </Button>

              {isLastStep ? (
                <Button
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="order-1 w-full bg-primary sm:order-2 sm:w-auto"
                >
                  {isSubmitting ? "Creating..." : "Create Workflow"}
                  <Check className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button
                  onClick={handleNext}
                  className="order-1 w-full sm:order-2 sm:w-auto"
                >
                  Next
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Post-create modal */}
      <Dialog open={postCreateModalOpen} onOpenChange={setPostCreateModalOpen}>
        <DialogContent className="mx-auto max-w-md">
          <DialogHeader>
            <DialogTitle>Workflow Created</DialogTitle>
            <DialogDescription>
              Workflow ID: {createdWorkflowId}
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 flex flex-col gap-3">
            <Button
              onClick={handleAddFinanceStep}
              className="bg-purple-700 text-white"
            >
              Add finance step
            </Button>
            <Button
              onClick={handleAddLogisticsStep}
              className="bg-blue-700 text-white"
            >
              Add logistics step
            </Button>
            <div className="mt-2 flex justify-end">
              <Button
                variant="outline"
                onClick={handleSkipAndView}
                className="ml-2"
              >
                Skip
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

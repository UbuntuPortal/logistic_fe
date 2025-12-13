"use client";

import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import type { WorkflowFormData, ValidationError } from "../types/workflow";
import { getSession } from "next-auth/react";

const initialFormData: WorkflowFormData = {
  request_id: "",
  workflow_name: "",
  description: "",
  shipment_duration: "",
  anticipated_amount: "",
  currency: "USD",
  shipment_type: "",
  shipment_mode: "",
  track_finance: false,
  premium_support: false,
};

export function useWorkflowForm() {
  const [formData, setFormData] = useState<WorkflowFormData>(initialFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const updateFormData = (
    field: keyof WorkflowFormData,
    value: WorkflowFormData[keyof WorkflowFormData]
  ) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const resetForm = () => {
    setFormData(initialFormData);
  };

  const validateForm = (): ValidationError[] => {
    const errors: ValidationError[] = [];

    if (!formData.workflow_name.trim()) {
      errors.push({
        field: "workflow_name",
        message: "Workflow name is required",
      });
    }

    if (!formData.description.trim()) {
      errors.push({ field: "description", message: "Description is required" });
    }

    if (!formData.shipment_duration) {
      errors.push({
        field: "shipment_duration",
        message: "Shipment duration is required",
      });
    }

    if (!formData.anticipated_amount) {
      errors.push({
        field: "anticipated_amount",
        message: "Anticipated amount is required",
      });
    } else if (
      isNaN(Number(formData.anticipated_amount)) ||
      Number(formData.anticipated_amount) <= 0
    ) {
      errors.push({
        field: "anticipated_amount",
        message: "Please enter a valid amount",
      });
    }

    if (!formData.shipment_type) {
      errors.push({
        field: "shipment_type",
        message: "Shipment type is required",
      });
    }

    if (!formData.shipment_mode) {
      errors.push({
        field: "shipment_mode",
        message: "Shipment mode is required",
      });
    }

    return errors;
  };

  const submitWorkflow = async (
    requestId: string | undefined
  ): Promise<{ id: string } | false> => {
    const errors = validateForm();

    if (errors.length > 0) {
      toast({
        title: "Validation Error",
        description: errors[0].message,
        variant: "destructive",
      });
      return false;
    }

    console.log("Submitting workflow with data:", formData);

    setIsSubmitting(true);

    try {
      // // If testing locally, allow bypassing the real API call and simulate success
      // if (process.env.NEXT_PUBLIC_SKIP_API_CALL === "true") {
      //   console.log(
      //     "[useWorkflowForm] Skipping API call, simulating workflow creation"
      //   );
      //   // small delay to emulate network
      //   await new Promise(res => setTimeout(res, 500));
      //   const fakeId = `test-${Date.now()}`;
      //   toast({
      //     title: "Success",
      //     description: "Workflow created (simulated)",
      //   });
      //   resetForm();
      //   return { id: fakeId };
      // }

      // Note: This would need to be implemented with your actual session management
      const session = await getSession();
      if (!session) {
        throw new Error("No Session Found");
      }

      // Create a copy of the form data to avoid mutating state
      const submissionData = { ...formData };

      if (requestId) {
        submissionData.request_id = requestId;
      } else {
        // Generate a random ID if no request ID is provided
        submissionData.request_id = crypto.randomUUID();
      }

      console.log(submissionData);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_LOGISTICS_BACKEND_API_URL}/api/workflow/workflows/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session?.user.accessToken}`,
          },
          body: JSON.stringify(submissionData),
        }
      );
      if (response.ok) {
        const data = await response.json();
        toast({
          title: "Success",
          description: "Workflow created successfully!",
        });
        resetForm();
        return { id: data.id };
      } else {
        const errorData = await response.json();
        console.log(errorData);
        toast({
          title: "Error",
          description: errorData.message || "Failed to create workflow",
          variant: "destructive",
        });
        return false;
      }
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error
            ? error.message
            : "Network error. Please try again.",
        variant: "destructive",
      });
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    formData,
    updateFormData,
    resetForm,
    submitWorkflow,
    isSubmitting,
    validateForm,
  };
}

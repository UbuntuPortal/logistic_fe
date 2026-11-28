"use client";

import { useState, useCallback } from "react";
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
  bco_name: "",
};

export function useWorkflowForm() {
  const [formData, setFormData] = useState<WorkflowFormData>(initialFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const updateFormData = useCallback(
    (
      field: keyof WorkflowFormData,
      value: WorkflowFormData[keyof WorkflowFormData]
    ) => {
      setFormData(prev => ({ ...prev, [field]: value }));
    },
    []
  );

  const resetForm = useCallback(() => {
    setFormData(initialFormData);
  }, []);

  const validateForm = useCallback((): ValidationError[] => {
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

    if (!formData.bco_name.trim()) {
      errors.push({
        field: "bco_name",
        message: "BCO name is required",
      });
    }

    return errors;
  }, [formData]);

  const submitWorkflow = useCallback(
    async (requestId: string | undefined): Promise<{ id: string } | false> => {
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
        const session = await getSession();
        if (!session) {
          throw new Error("No Session Found");
        }

        const submissionData = { ...formData };

        if (requestId) {
          submissionData.request_id = requestId;
        } else {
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
    },
    [formData, validateForm, toast, resetForm]
  );

  return {
    formData,
    updateFormData,
    resetForm,
    submitWorkflow,
    isSubmitting,
    validateForm,
  };
}

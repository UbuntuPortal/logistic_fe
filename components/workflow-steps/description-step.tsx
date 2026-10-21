"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { WorkflowFormData } from "../../types/workflow";

interface DescriptionStepProps {
  formData: WorkflowFormData;
  updateFormData: (
    field: keyof WorkflowFormData,
    value: WorkflowFormData[keyof WorkflowFormData]
  ) => void;
  requestId?: string;
}

export function DescriptionStep({
  formData,
  updateFormData,
  requestId,
}: DescriptionStepProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="workflow-name" className="text-sm font-medium">
          Workflow Name *
        </Label>
        <Input
          id="workflow-name"
          placeholder="Enter workflow name"
          value={formData.workflow_name}
          onChange={e => updateFormData("workflow_name", e.target.value)}
          className="w-full"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="workflow-description" className="text-sm font-medium">
          Workflow Description *
        </Label>
        <Textarea
          id="workflow-description"
          placeholder="Describe your workflow"
          value={formData.description}
          onChange={e => updateFormData("description", e.target.value)}
          className="min-h-[100px] w-full resize-none"
        />
      </div>

      {!requestId && (
        <div className="space-y-2">
          <Label htmlFor="bco-name" className="text-sm font-medium">
            BCO Name *
          </Label>
          <Input
            id="bco-name"
            placeholder="Enter BCO name"
            value={formData.bco_name}
            onChange={e => updateFormData("bco_name", e.target.value)}
            className="w-full"
          />
        </div>
      )}
    </div>
  );
}

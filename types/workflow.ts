export interface WorkflowFormData {
  request_id?: string;
  workflow_name: string;
  description: string;
  shipment_duration: string;
  anticipated_amount: string;
  currency: string;
  shipment_type: string;
  shipment_mode: string;
  track_finance: boolean;
  premium_support: boolean;
  bco_name: string;
}

export interface ValidationError {
  field: keyof WorkflowFormData;
  message: string;
}

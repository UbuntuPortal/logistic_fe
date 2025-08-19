export interface ComplianceCheck {
  id?: number;
  status?: "pending" | "approved" | "rejected";
  missing_docs?: string;
  verified_at?: string;
  document: number;
}

export interface CreateComplianceCheckPayload {
  status?: "pending" | "approved" | "rejected";
  missing_docs?: string;
  document: number;
}

export interface TradeDocument {
  id?: number;
  user_id: string;
  document_type: "BL" | "PL" | "CL";
  file?: string;
  created_at?: string;
  verified?: boolean;
}

export interface CreateTradeDocumentPayload {
  user_id: string;
  document_type: "BL" | "PL" | "CL";
  verified?: boolean;
}

export interface Shipment {
  id?: string;
  user_id?: string;
  tracking_id?: string;
  origin_port: string;
  destination_port: string;
  shipper: string;
  consignee_number: string;
  commodity_name: string;
  cargo_description: string;
  total_cargo_weight: string;
  shipment_type: "Import" | "Export";
  shipment_mode:
    | "Air Freight"
    | "Land Freight"
    | "Sea Freight SSL"
    | "Sea Freight LCL"
    | "Sea Freight FCL";
  bl_number: string;
  container_number: string;
  shipment_start_time: string;
  estimated_delivery_time: string;
  shipping_line?: string;
  vessel_name?: string;
  status?: "Pending" | "In Transit" | "Delivered" | "Cancelled";
  shipment_start_date: string;
  bco_name: string;
  estimated_delivery: string;
  bco_email: string;
  insurance?: boolean;
  packaging?:
    | "Boxes and cartons"
    | "Plates & Crates"
    | "Drums and barrels"
    | "Bags and Sacks"
    | "International Bulk"
    | "container(IBCs)"
    | "Tank Container"
    | "Pallets"
    | "Rolls"
    | "Loose Cargo"
    | "Dunnage"
    | "Protective Material( bubble wrap, padding)"
    | "Freed cargo"
    | "Other";
  cargo_quantity: number;
  cargo_weight_measurement?: "Kilograms (kg)" | "Pounds (lbs)" | "Tons (t)";
  timezone?: string;
}

export interface CreateShipmentPayload
  extends Omit<Shipment, "id" | "user_id" | "tracking_id"> {}

export interface Service {
  id?: string;
  name: string;
}

export interface CreateServicePayload {
  name: string;
}

export interface CreateVendor {
  name: string;
  email?: string;
  payment_timing: "BEFORE" | "AFTER";
  days_due?: number;
  percentage_due?: string;
  payment_method: "BANK" | "MOBILE_MONEY" | "BOTH";
  country?: string;
  bank_name?: string;
  account_number?: string;
  mobile_network?: string;
  mobile_code?: string;
  service_ids: string[];
  services?: Service[];
  vendor_id?: string;
}

export interface CreateVendorPayload
  extends Omit<CreateVendor, "services" | "vendor_id"> {}

export interface FinanceStep {
  id?: number;
  workflow: string;
  finance_category: string;
  amount: string;
  reminder_before_days?: number;
  auto_remind?: boolean;
}

export interface CreateFinanceStepPayload extends Omit<FinanceStep, "id"> {}

export interface LogisticsStep {
  id?: number;
  workflow: string;
  theme_title: string;
  description?: string;
  estimated_duration: string;
  start_alert_days_before?: number;
  notify_email?: boolean;
  notify_sms?: boolean;
  logistics_service_provider: string;
}

export interface CreateLogisticsStepPayload extends Omit<LogisticsStep, "id"> {}

export interface Workflow {
  id?: string;
  workflow_name: string;
  description?: string;
  status?: "DRAFT" | "READY" | "COMPLETED";
  submitted_date?: string;
  shipment_duration?: string;
  anticipated_amount?: string;
  currency?: "USD" | "EUR" | "GBP";
  shipment_type?: "IMPORT" | "EXPORT";
  shipment_mode?: "AIR" | "LAND" | "EXPRESS" | "SEA";
  track_finance?: boolean;
  premium_support?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CreateWorkflowPayload
  extends Omit<
    Workflow,
    "id" | "status" | "submitted_date" | "created_at" | "updated_at"
  > {}

export interface UpdateWorkflowStatusPayload {
  status?: "DRAFT" | "READY" | "COMPLETED";
}

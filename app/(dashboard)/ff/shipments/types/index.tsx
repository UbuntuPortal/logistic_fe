// Core shipment types based on API schema
export type ShipmentType = "Import" | "Export";
export type ShipmentMode =
  | "Air Freight"
  | "Land Freight"
  | "Sea Freight SSL"
  | "Sea Freight LCL"
  | "Sea Freight FCL";
export type ShipmentStatus =
  | "Pending"
  | "In Transit"
  | "Delivered"
  | "Cancelled";
export type PackagingType =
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
export type CargoWeightMeasurement =
  | "Kilograms (kg)"
  | "Pounds (lbs)"
  | "Tons (t)";

// Base shipment interface from API
export interface BaseShipment {
  id: string;
  user_id: string;
  tracking_id: string;
  status: ShipmentStatus;
  origin_port: string;
  destination_port: string;
  shipper: string;
  consignee_number: string;
  commodity_name: string;
  cargo_description: string;
  total_cargo_weight: string;
  shipment_type: ShipmentType;
  shipment_mode: ShipmentMode;
  bl_number: string;
  container_number: string;
  shipment_start_time: string;
  estimated_delivery_time: string;
  shipment_start_date: string;
  bco_name: string;
  estimated_delivery: string;
  bco_email: string;
  cargo_quantity: number;
  shipping_line?: string;
  vessel_name?: string;
  insurance?: boolean;
  packaging?: PackagingType;
  cargo_weight_measurement?: CargoWeightMeasurement;
  timezone?: string;
  created_at?: string;
  updated_at?: string;
}

// Extended shipment data for UI components (legacy support)
export interface ShipmentData extends Partial<BaseShipment> {
  // Legacy UI fields (for backward compatibility)
  origin: string;
  destination: string;
  consignee: string;
  bookingDate: string;
  recipient: string;
  importDetails: string;
  insurancePolicy: string;
  invoiceId: string;
  services: ServiceItem[];

  // Additional UI fields
  carrier?: string;
  commodityName?: string;
  packageType?: string;
  weight?: string;
  netWeight?: string;
  grossWeight?: string;
  cargoValue?: string;
  logisticsSteps?: LogisticsStep[];
}

// Service item for invoices
export interface ServiceItem {
  name: string;
  amount: string;
}

// Logistics step for timeline
export interface LogisticsStep {
  name: string;
  description: string;
  time?: string;
  status?: "completed" | "in-progress" | "pending";
}

// Timeline item type
export interface TimelineItemType {
  date?: string;
  title?: string;
  time: string;
  active?: boolean;
  hasAction?: boolean;
  isLast?: boolean;
  status?: string;
  location?: string;
}

// Vendor payment type
export interface VendorPaymentType {
  id: string;
  service: string;
  amount: string;
  vendor: string;
  status: "Paid" | "Pending";
  paymentDate: string;
  vendorName: string;
  date: string;
}

// Payment form data
export interface PaymentFormData {
  paymentType?: string;
  amountPaid?: string;
  email?: string;
  cardNumber?: string;
  expiry?: string;
  cvc?: string;
  rememberMe?: boolean;
}

// API request/response types
export interface CreateShipmentRequest {
  origin_port: string;
  destination_port: string;
  shipper: string;
  consignee_number: string;
  commodity_name: string;
  cargo_description: string;
  total_cargo_weight: string;
  shipment_type: ShipmentType;
  shipment_mode: ShipmentMode;
  bl_number: string;
  container_number: string;
  shipment_start_time: string;
  estimated_delivery_time: string;
  shipment_start_date: string;
  bco_name: string;
  estimated_delivery: string;
  bco_email: string;
  cargo_quantity: number;
  shipping_line?: string;
  vessel_name?: string;
  insurance?: boolean;
  packaging?: PackagingType;
  cargo_weight_measurement?: CargoWeightMeasurement;
  timezone?: string;
}

export type UpdateShipmentRequest = Partial<CreateShipmentRequest>;

// API Error types
export interface ApiError {
  message: string;
  code?: string;
  details?: unknown;
}

// Context types
export interface ShipmentContextType {
  // Current shipment state
  currentShipment: BaseShipment | null;
  currentShipmentLoading: boolean;
  currentShipmentError: string | null;

  // Dashboard data (legacy support)
  shipmentData: ShipmentData;
  timelineData: TimelineItemType[];
  vendorPayments: VendorPaymentType[];
  loading: boolean;
  error: string | null;

  // Actions
  fetchShipmentById: (id: string) => Promise<void>;
  updateShipment: (
    id: string,
    data: UpdateShipmentRequest
  ) => Promise<BaseShipment>;
  clearCurrentShipment: () => void;
  refreshShipmentData: () => Promise<void>;

  // Payment actions
  handleRecordPayment: (data: PaymentFormData) => Promise<void>;
  handleMakePayment: (data: PaymentFormData) => Promise<void>;
  handleViewQuoteDetails: () => void;
  markAsPaid: (index: number) => Promise<{
    success: boolean;
    message: string;
    updatedItem: VendorPaymentType | null;
  }>;
  deletePayment: (index: number) => Promise<{
    success: boolean;
    message: string;
    deletedItem: VendorPaymentType | null;
  }>;
}

// UI Context types
export const TABS = {
  OVERVIEW: "shipment-overview",
  VENDOR_PAYMENTS: "vendor-payments",
  INVOICE: "invoice",
  DOCUMENTS: "documents",
} as const;

export type TabValue = (typeof TABS)[keyof typeof TABS];

export interface UIContextType {
  activeTab: TabValue;
  setActiveTab: (tab: TabValue) => void;
  activeNavItem: string;
  setActiveNavItem: (item: string) => void;
  notificationsOpen: boolean;
  setNotificationsOpen: (open: boolean) => void;
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  recordPaymentModalOpen: boolean;
  setRecordPaymentModalOpen: (open: boolean) => void;
  makePaymentModalOpen: boolean;
  setMakePaymentModalOpen: (open: boolean) => void;
  openRecordPaymentModal: () => void;
  closeRecordPaymentModal: () => void;
  openMakePaymentModal: () => void;
  closeMakePaymentModal: () => void;
}

// Form validation types
export interface FormErrors {
  [key: string]: string | undefined;
}

// Component prop types
export interface ShipmentHeaderProps {
  shipment: BaseShipment;
}

export interface TabContentProps {
  shipment: BaseShipment;
}

// Legacy type aliases for backward compatibility
export type TabType = "Invoices" | "Vendor Payments" | "Overview" | "Documents";
export type NavItemType = "Shipments" | "Analytics" | "Settings";

/* eslint-disable @typescript-eslint/no-explicit-any */
// Legacy shipmentApi - now using our centralized API layer
// Re-export types and hooks from the new API integration
export {
  type Shipment as ShipmentResponse,
  type CreateShipmentPayload as CreateShipmentData,
  useShipments,
  useShipment,
  useCreateShipment,
  useUpdateShipment,
  useDeleteShipment,
  useRunScheduledTask,
} from "@/lib/api";

import {
  mockTimelineData,
  shipmentData,
  vendorPaymentsData,
} from "../lib/data";
import { ShipmentData, TimelineItemType, VendorPaymentType } from "../types";

// Keep legacy types for backward compatibility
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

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

// Legacy API service - keeping for backward compatibility during migration
// This now wraps our TanStack Query hooks for non-hook usage
export const shipmentApi = {
  // Note: These methods are now deprecated
  // Use the TanStack Query hooks directly for better caching and state management

  // Legacy methods - keeping for backward compatibility with mock data
  // These should be gradually migrated to use proper backend endpoints

  // Get shipment data (mock data)
  getShipmentData: async (): Promise<ShipmentData> => {
    try {
      return shipmentData;
    } catch (error) {
      console.error("Error fetching shipment data:", error);
      throw error;
    }
  },

  // Get timeline data (mock data)
  getTimelineData: async (): Promise<TimelineItemType[]> => {
    try {
      return mockTimelineData;
    } catch (error) {
      console.error("Error fetching timeline data:", error);
      throw error;
    }
  },

  // Get vendor payments (mock data)
  getVendorPayments: async (): Promise<VendorPaymentType[]> => {
    try {
      return vendorPaymentsData.map((item: any) => ({
        id: item.id,
        vendorName: item.vendorName,
        amount: item.amount,
        status: item.status,
        date: item.date,
      })) as VendorPaymentType[];
    } catch (error) {
      console.error("Error fetching vendor payments:", error);
      throw error;
    }
  },

  // Payment methods (mock implementations)
  recordPayment: async (paymentData: any): Promise<any> => {
    try {
      console.log("Recording payment:", paymentData);
      return { success: true, data: paymentData };
    } catch (error) {
      console.error("Error recording payment:", error);
      throw error;
    }
  },

  makePayment: async (paymentData: any): Promise<any> => {
    try {
      console.log("Making payment:", paymentData);
      return { success: true, data: paymentData };
    } catch (error) {
      console.error("Error making payment:", error);
      throw error;
    }
  },

  updatePaymentStatus: async (
    paymentId: string,
    status: string
  ): Promise<any> => {
    try {
      console.log(`Updating payment ${paymentId} to ${status}`);
      return { success: true, paymentId, status };
    } catch (error) {
      console.error("Error updating payment status:", error);
      throw error;
    }
  },

  deletePayment: async (paymentId: string): Promise<any> => {
    try {
      console.log(`Deleting payment ${paymentId}`);
      return { success: true, paymentId };
    } catch (error) {
      console.error("Error deleting payment:", error);
      throw error;
    }
  },

  // Backwards-compatible: return an array of shipments for legacy callers
  getShipments: async (): Promise<any[]> => {
    try {
      // If shipmentData already contains a list of items use it, otherwise synthesize
      const maybeItems = (shipmentData as any).items;
      if (Array.isArray(maybeItems)) return maybeItems;

      // Build a minimal shipment object from the single shipmentData entry
      const item = shipmentData as any;
      const sample = {
        id: item.id || "sample-1",
        tracking_id: item.invoiceId || "SHIP0001",
        shipper: item.shipper || "",
        commodity_name: item.importDetails || "",
        origin_port: item.origin || "",
        destination_port: item.destination || "",
        shipment_type: "Import",
        shipment_mode: "Sea Freight FCL",
        status: "Pending",
        estimated_delivery: new Date().toISOString(),
        cargo_quantity: 1,
        total_cargo_weight: 0,
        cargo_weight_measurement: "kg",
      };

      return [sample];
    } catch (error) {
      console.error("Error fetching shipments list:", error);
      throw error;
    }
  },

  // Backwards-compatible delete for legacy callers
  deleteShipment: async (shipmentId: string): Promise<any> => {
    try {
      console.log(`Deleting shipment ${shipmentId}`);
      return { success: true, shipmentId };
    } catch (error) {
      console.error("Error deleting shipment:", error);
      throw error;
    }
  },
};

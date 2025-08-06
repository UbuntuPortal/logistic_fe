/* eslint-disable @typescript-eslint/no-explicit-any */
import axios from "axios";
import {
  mockTimelineData,
  shipmentData,
  vendorPaymentsData,
} from "../lib/data";
import { TimelineItemType, ShipmentData } from "../types";

// Define shipment types based on your API schema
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

export interface CreateShipmentData {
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

export interface ShipmentResponse extends CreateShipmentData {
  id: string;
  user_id: string;
  tracking_id: string;
  status: ShipmentStatus;
}

// Define a type for vendor payments
export type VendorPaymentType = {
  id: string;
  vendorName: string;
  amount: number;
  status: string;
  date: string;
};

// Create an axios instance with default config for Next.js API routes
// Authentication is now handled server-side in the API routes
const api = axios.create({
  baseURL: "/api", // Use Next.js API routes
  headers: {
    "Content-Type": "application/json",
  },
});

// Add response interceptor for error handling
api.interceptors.response.use(
  response => {
    return response;
  },
  error => {
    // Handle common errors
    if (error.response) {
      // Server responded with an error status
      if (error.response.status === 401) {
        // Handle unauthorized - redirect to login
        console.error("Unauthorized access - redirecting to login");
        window.location.href = "/login";
      } else if (error.response.status === 403) {
        console.error("Forbidden - insufficient permissions");
      } else if (error.response.status === 404) {
        console.error("Resource not found");
      } else if (error.response.status >= 500) {
        console.error("Server error");
      }
    } else if (error.request) {
      // Request was made but no response
      console.error("Network error");
    } else {
      // Something else happened
      console.error("Error", error.message);
    }
    return Promise.reject(error);
  }
);

// Shipment API service
export const shipmentApi = {
  // Create a new shipment
  createShipment: async (
    shipmentData: CreateShipmentData
  ): Promise<ShipmentResponse> => {
    try {
      const response = await api.post("/shipments", shipmentData);
      return response.data;
    } catch (error) {
      console.error("Error creating shipment:", error);
      throw error;
    }
  },

  // Get all shipments
  getShipments: async (): Promise<ShipmentResponse[]> => {
    try {
      const response = await api.get("/shipments");
      return response.data;
    } catch (error) {
      console.error("Error fetching shipments:", error);
      throw error;
    }
  },

  // Get single shipment by ID
  getShipment: async (id: string): Promise<ShipmentResponse> => {
    try {
      const response = await api.get(`/shipments/${id}`);
      return response.data;
    } catch (error) {
      console.error("Error fetching shipment:", error);
      throw error;
    }
  },

  // Update shipment
  updateShipment: async (
    id: string,
    shipmentData: Partial<CreateShipmentData>
  ): Promise<ShipmentResponse> => {
    try {
      const response = await api.patch(`/shipments/${id}`, shipmentData);
      return response.data;
    } catch (error) {
      console.error("Error updating shipment:", error);
      throw error;
    }
  },

  // Delete shipment
  deleteShipment: async (id: string): Promise<void> => {
    try {
      await api.delete(`/shipments/${id}`);
    } catch (error) {
      console.error("Error deleting shipment:", error);
      throw error;
    }
  },

  // Run scheduled task
  runScheduledTask: async (): Promise<any> => {
    try {
      const response = await api.post("/shipments/scheduled-task");
      return response.data;
    } catch (error) {
      console.error("Error running scheduled task:", error);
      throw error;
    }
  },

  // Get shipment data (existing method - keeping for backward compatibility)
  getShipmentData: async (): Promise<ShipmentData> => {
    try {
      // In a real app, this would be an API call
      // const response = await api.get('/shipment');
      // return response.data;

      // For now, return mock data
      return shipmentData;
    } catch (error) {
      console.error("Error fetching shipment data:", error);
      throw error;
    }
  },

  // Get timeline data
  getTimelineData: async (): Promise<TimelineItemType[]> => {
    try {
      // In a real app, this would be an API call
      // const response = await api.get('/timeline');
      // return response.data;

      // For now, return mock data
      return mockTimelineData;
    } catch (error) {
      console.error("Error fetching timeline data:", error);
      throw error;
    }
  },

  // Get vendor payments
  getVendorPayments: async (): Promise<VendorPaymentType[]> => {
    try {
      // In a real app, this would be an API call
      // const response = await api.get('/vendor-payments');
      // return response.data;

      // For now, return mock data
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

  // Record a payment
  recordPayment: async (paymentData: any): Promise<any> => {
    try {
      // In a real app, this would be an API call
      // const response = await api.post('/payments', paymentData);
      // return response.data;

      // For now, just log and return the data
      console.log("Recording payment:", paymentData);
      return { success: true, data: paymentData };
    } catch (error) {
      console.error("Error recording payment:", error);
      throw error;
    }
  },

  // Make a payment
  makePayment: async (paymentData: any): Promise<any> => {
    try {
      // In a real app, this would be an API call
      // const response = await api.post('/make-payment', paymentData);
      // return response.data;

      // For now, just log and return the data
      console.log("Making payment:", paymentData);
      return { success: true, data: paymentData };
    } catch (error) {
      console.error("Error making payment:", error);
      throw error;
    }
  },

  // Update payment status
  updatePaymentStatus: async (
    paymentId: string,
    status: string
  ): Promise<any> => {
    try {
      // In a real app, this would be an API call
      // const response = await api.put(`/payments/${paymentId}`, { status });
      // return response.data;

      // For now, just log and return the data
      console.log(`Updating payment ${paymentId} to ${status}`);
      return { success: true, paymentId, status };
    } catch (error) {
      console.error("Error updating payment status:", error);
      throw error;
    }
  },

  // Delete a payment
  deletePayment: async (paymentId: string): Promise<any> => {
    try {
      // In a real app, this would be an API call
      // const response = await api.delete(`/payments/${paymentId}`);
      // return response.data;

      // For now, just log and return the data
      console.log(`Deleting payment ${paymentId}`);
      return { success: true, paymentId };
    } catch (error) {
      console.error("Error deleting payment:", error);
      throw error;
    }
  },
};

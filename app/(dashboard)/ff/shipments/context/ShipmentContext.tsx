"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  BaseShipment,
  PaymentFormData,
  ShipmentContextType,
  ShipmentData,
  TimelineItemType,
  UpdateShipmentRequest,
  VendorPaymentType,
} from "../types";
import { useShipment as useShipmentQuery, useUpdateShipment } from "@/lib/api";
import { mockTimelineData, vendorPaymentsData } from "../lib/data";
import type { Shipment } from "@/lib/api/types";

const ShipmentContext = createContext<ShipmentContextType | undefined>(
  undefined
);

interface ShipmentProviderProps {
  children: ReactNode;
  id?: string;
}

export function ShipmentProvider({ children, id }: ShipmentProviderProps) {
  // Use Tanstack Query for shipment data
  const {
    data: currentShipment,
    isLoading: currentShipmentLoading,
    error: currentShipmentError,
    refetch: refetchShipment,
  } = useShipmentQuery(id || "");

  const updateShipmentMutation = useUpdateShipment();

  // Dashboard state - derived from API data
  const [timelineData, setTimelineData] = useState<TimelineItemType[]>([]);
  const [vendorPayments, setVendorPayments] = useState<VendorPaymentType[]>([]);
  const [loading] = useState(false);
  const [error] = useState<string | null>(null);

  // Helper: Map API response to legacy ShipmentData format for backward compatibility
  const mapToLegacyFormat = useCallback((shipment: Shipment): ShipmentData => {
    return {
      // Include all original fields first
      ...shipment,

      // Override with legacy format mappings
      origin: shipment.origin_port || "",
      destination: shipment.destination_port || "",
      shipper: shipment.bco_name || "",
      consignee: shipment.consignee_number || "",
      bookingDate: shipment.shipment_start_date || "",
      recipient: shipment.bco_name || "",
      importDetails: shipment.cargo_description || "",
      insurancePolicy: shipment.insurance ? "Covered" : "Not Covered",
      invoiceId: shipment.bl_number || "",
      services: [
        { name: "Freight Charges", amount: "$2,500.00" },
        { name: "Documentation", amount: "$150.00" },
        {
          name: "Insurance",
          amount: shipment.insurance ? "$300.00" : "$0.00",
        },
      ],

      // Additional derived fields
      carrier: shipment.shipping_line || "",
      commodityName: shipment.commodity_name || "",
      packageType: shipment.packaging || "",
      weight: `${shipment.total_cargo_weight || "0"} ${shipment.cargo_weight_measurement || "kg"}`,
      netWeight: shipment.total_cargo_weight || "0",
      grossWeight: shipment.total_cargo_weight || "0",
      cargoValue: "$24,000.02", // This would come from API calculation

      logisticsSteps: [
        {
          name: "Shipment Created",
          description: "Booking confirmed and documentation prepared",
          time: shipment.shipment_start_date || "",
          status: "completed" as const,
        },
        {
          name: "In Transit",
          description: `${shipment.shipment_mode || "Transport"} transport in progress`,
          time: shipment.estimated_delivery_time || "",
          status:
            shipment.status === "In Transit"
              ? "in-progress"
              : shipment.status === "Delivered"
                ? "completed"
                : ("pending" as const),
        },
        {
          name: "Delivered",
          description: "Cargo delivered to destination port",
          time: shipment.status === "Delivered" ? new Date().toISOString() : "",
          status:
            shipment.status === "Delivered"
              ? "completed"
              : ("pending" as const),
        },
      ],
    };
  }, []);

  // Primary API methods
  const fetchShipmentById = useCallback(
    async (shipmentId: string): Promise<void> => {
      if (shipmentId) {
        await refetchShipment();
        // Set mock data for timeline and payments
        setTimelineData(mockTimelineData);
        setVendorPayments(vendorPaymentsData);
      }
    },
    [refetchShipment]
  );

  const updateShipment = useCallback(
    async (
      shipmentId: string,
      data: UpdateShipmentRequest
    ): Promise<BaseShipment> => {
      const result = await updateShipmentMutation.mutateAsync({
        id: shipmentId,
        data: data as any, // Type conversion needed
      });
      return result as BaseShipment; // Type conversion from API response
    },
    [updateShipmentMutation]
  );

  const refreshShipmentData = useCallback(async (): Promise<void> => {
    if (currentShipment?.id) {
      await fetchShipmentById(currentShipment.id.toString());
    }
  }, [currentShipment?.id, fetchShipmentById]);

  const clearCurrentShipment = useCallback(() => {
    // With Tanstack Query, we can't directly clear the cache data
    // but we can reset the local state
    setTimelineData([]);
    setVendorPayments([]);
  }, []);

  // Payment handlers - Mock implementations for now
  const handleRecordPayment = useCallback(
    async (data: PaymentFormData): Promise<void> => {
      try {
        // TODO: Implement actual payment recording API
        console.log("Recording payment:", data);
        await refreshShipmentData(); // Refresh data after payment
      } catch (err) {
        console.error("Error recording payment:", err);
        throw err;
      }
    },
    [refreshShipmentData]
  );

  const handleMakePayment = useCallback(
    async (data: PaymentFormData): Promise<void> => {
      try {
        // TODO: Implement actual payment API
        console.log("Making payment:", data);
        await refreshShipmentData(); // Refresh data after payment
      } catch (err) {
        console.error("Error making payment:", err);
        throw err;
      }
    },
    [refreshShipmentData]
  );

  const handleViewQuoteDetails = useCallback(() => {
    // This would open a modal or navigate to quote details
    console.log("Viewing quote details for:", currentShipment?.id);
  }, [currentShipment?.id]);

  const markAsPaid = useCallback(
    async (index: number) => {
      try {
        const payment = vendorPayments[index];
        if (!payment) throw new Error("Payment not found");

        // TODO: Implement actual payment status update API
        console.log("Marking payment as paid:", payment.id);

        // Update local state optimistically
        const updatedPayments = [...vendorPayments];
        updatedPayments[index] = {
          ...payment,
          status: "Paid",
          paymentDate: new Date().toISOString(),
        };
        setVendorPayments(updatedPayments);

        return {
          success: true,
          message: `Marked ${payment.service} as paid`,
          updatedItem: updatedPayments[index],
        };
      } catch (err) {
        console.error("Error marking payment as paid:", err);
        return {
          success: false,
          message: "Failed to update payment status",
          updatedItem: null,
        };
      }
    },
    [vendorPayments]
  );

  const deletePayment = useCallback(
    async (index: number) => {
      try {
        const payment = vendorPayments[index];
        if (!payment) throw new Error("Payment not found");

        // TODO: Implement actual payment deletion API
        console.log("Deleting payment:", payment.id);

        // Update local state
        const updatedPayments = vendorPayments.filter((_, i) => i !== index);
        setVendorPayments(updatedPayments);

        return {
          success: true,
          message: `Deleted ${payment.service}`,
          deletedItem: payment,
        };
      } catch (err) {
        console.error("Error deleting payment:", err);
        return {
          success: false,
          message: "Failed to delete payment",
          deletedItem: null,
        };
      }
    },
    [vendorPayments]
  );

  // Auto-load mock data when shipment is available
  useEffect(() => {
    if (currentShipment) {
      setTimelineData(mockTimelineData);
      setVendorPayments(vendorPaymentsData);
    }
  }, [currentShipment]);

  // Derived shipment data for legacy components
  const shipmentData: ShipmentData = currentShipment
    ? mapToLegacyFormat(currentShipment)
    : {
        origin: "",
        destination: "",
        shipper: "",
        consignee: "",
        bookingDate: "",
        recipient: "",
        importDetails: "",
        insurancePolicy: "",
        invoiceId: "",
        services: [],
      };

  const contextValue: ShipmentContextType = {
    // Primary state
    currentShipment: (currentShipment as BaseShipment) || null,
    currentShipmentLoading,
    currentShipmentError: currentShipmentError?.message || null,

    // Legacy state (derived from API data)
    shipmentData,
    timelineData,
    vendorPayments,
    loading,
    error,

    // Actions
    fetchShipmentById,
    updateShipment,
    clearCurrentShipment,
    refreshShipmentData,

    // Payment actions
    handleRecordPayment,
    handleMakePayment,
    handleViewQuoteDetails,
    markAsPaid,
    deletePayment,
  };

  return (
    <ShipmentContext.Provider value={contextValue}>
      {children}
    </ShipmentContext.Provider>
  );
}

export function useShipment() {
  const context = useContext(ShipmentContext);
  if (context === undefined) {
    throw new Error("useShipment must be used within a ShipmentProvider");
  }
  return context;
}

export { ShipmentContext };

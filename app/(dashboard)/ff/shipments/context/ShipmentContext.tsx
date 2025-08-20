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
import { shipmentApi } from "../services/shipmentApi";

const ShipmentContext = createContext<ShipmentContextType | undefined>(
  undefined
);

interface ShipmentProviderProps {
  children: ReactNode;
  id?: string;
}

export function ShipmentProvider({ children, id }: ShipmentProviderProps) {
  // Primary state - using API data as single source of truth
  const [currentShipment, setCurrentShipment] = useState<BaseShipment | null>(
    null
  );
  const [currentShipmentLoading, setCurrentShipmentLoading] = useState(false);
  const [currentShipmentError, setCurrentShipmentError] = useState<
    string | null
  >(null);

  // Dashboard state - derived from API data
  const [timelineData, setTimelineData] = useState<TimelineItemType[]>([]);
  const [vendorPayments, setVendorPayments] = useState<VendorPaymentType[]>([]);
  const [loading] = useState(false);
  const [error] = useState<string | null>(null);

  // Helper: Map API response to legacy ShipmentData format for backward compatibility
  const mapToLegacyFormat = useCallback(
    (shipment: BaseShipment): ShipmentData => {
      return {
        // Map to legacy format
        origin: shipment.origin_port,
        destination: shipment.destination_port,
        // shipper: shipment.shipper,
        consignee: shipment.consignee_number,
        bookingDate: shipment.shipment_start_date,
        recipient: shipment.bco_name,
        importDetails: shipment.cargo_description,
        insurancePolicy: shipment.insurance ? "Covered" : "Not Covered",
        invoiceId: shipment.bl_number,
        services: [
          { name: "Freight Charges", amount: "$2,500.00" },
          { name: "Documentation", amount: "$150.00" },
          {
            name: "Insurance",
            amount: shipment.insurance ? "$300.00" : "$0.00",
          },
        ],

        // Include all original fields
        ...shipment,

        // Additional derived fields
        carrier: shipment.shipping_line,
        commodityName: shipment.commodity_name,
        packageType: shipment.packaging,
        weight: `${shipment.total_cargo_weight} ${shipment.cargo_weight_measurement || "kg"}`,
        netWeight: shipment.total_cargo_weight,
        grossWeight: shipment.total_cargo_weight,
        cargoValue: "$24,000.02", // This would come from API calculation

        logisticsSteps: [
          {
            name: "Shipment Created",
            description: "Booking confirmed and documentation prepared",
            time: shipment.shipment_start_date,
            status: "completed" as const,
          },
          {
            name: "In Transit",
            description: `${shipment.shipment_mode} transport in progress`,
            time: shipment.estimated_delivery_time,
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
            time:
              shipment.status === "Delivered" ? new Date().toISOString() : "",
            status:
              shipment.status === "Delivered"
                ? "completed"
                : ("pending" as const),
          },
        ],
      };
    },
    []
  );

  // Primary API methods
  const fetchShipmentById = useCallback(
    async (shipmentId: string): Promise<void> => {
      try {
        setCurrentShipmentLoading(true);
        setCurrentShipmentError(null);

        const response = await shipmentApi.getShipment(shipmentId);
        setCurrentShipment(response);

        // Also fetch related data
        const [timeline, payments] = await Promise.all([
          shipmentApi.getTimelineData(),
          shipmentApi.getVendorPayments(),
        ]);

        setTimelineData(timeline);
        setVendorPayments(payments);
      } catch (err: any) {
        console.error("Error fetching shipment:", err);
        setCurrentShipmentError(
          err.response?.data?.message || "Failed to fetch shipment details"
        );
      } finally {
        setCurrentShipmentLoading(false);
      }
    },
    []
  );

  const updateShipment = useCallback(
    async (
      shipmentId: string,
      data: UpdateShipmentRequest
    ): Promise<BaseShipment> => {
      try {
        setCurrentShipmentLoading(true);
        setCurrentShipmentError(null);

        const response = await shipmentApi.updateShipment(shipmentId, data);
        setCurrentShipment(response);

        return response;
      } catch (err: any) {
        console.error("Error updating shipment:", err);
        setCurrentShipmentError("Failed to update shipment");
        throw err;
      } finally {
        setCurrentShipmentLoading(false);
      }
    },
    []
  );

  const refreshShipmentData = useCallback(async (): Promise<void> => {
    if (currentShipment?.id) {
      await fetchShipmentById(currentShipment.id);
    }
  }, [currentShipment?.id, fetchShipmentById]);

  const clearCurrentShipment = useCallback(() => {
    setCurrentShipment(null);
    setCurrentShipmentError(null);
    setCurrentShipmentLoading(false);
    setTimelineData([]);
    setVendorPayments([]);
  }, []);

  // Payment handlers
  const handleRecordPayment = useCallback(
    async (data: PaymentFormData): Promise<void> => {
      try {
        await shipmentApi.recordPayment(data);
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
        await shipmentApi.makePayment(data);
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

        await shipmentApi.updatePaymentStatus(payment.id, "Paid");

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

        await shipmentApi.deletePayment(payment.id);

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

  // Auto-fetch shipment when ID prop changes
  useEffect(() => {
    if (id) {
      fetchShipmentById(id);
    }
    return () => {
      if (id) clearCurrentShipment();
    };
  }, [id, fetchShipmentById, clearCurrentShipment]);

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
    currentShipment,
    currentShipmentLoading,
    currentShipmentError,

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

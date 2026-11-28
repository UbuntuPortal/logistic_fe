import { backendClient } from "../client";
import type { Shipment, CreateShipmentPayload } from "../types";

export const shipmentsService = {
  getAll: async (): Promise<Shipment[]> => {
    const response = await backendClient.get("/shipments/shipments/");
    return response.data;
  },

  getById: async (id: string): Promise<Shipment> => {
    const response = await backendClient.get(`/shipments/shipments/${id}/`);
    return response.data;
  },

  create: async (data: CreateShipmentPayload): Promise<Shipment> => {
    const response = await backendClient.post("/shipments/shipments/", data);
    return response.data;
  },

  update: async (
    id: string,
    data: Partial<CreateShipmentPayload>
  ): Promise<Shipment> => {
    const response = await backendClient.put(
      `/shipments/shipments/${id}/`,
      data
    );
    return response.data;
  },

  partialUpdate: async (
    id: string,
    data: Partial<CreateShipmentPayload>
  ): Promise<Shipment> => {
    const response = await backendClient.patch(
      `/shipments/shipments/${id}/`,
      data
    );
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await backendClient.delete(`/shipments/shipments/${id}/`);
  },

  runScheduledTask: async (): Promise<void> => {
    await backendClient.post("/shipments/run-scheduled-task/");
  },

  // Search shipments by tracking id (returns array)
  searchByTrackingId: async (trackingId: string): Promise<Shipment[]> => {
    const response = await backendClient.get(`/shipments/shipments/`, {
      params: { tracking_id: trackingId },
    });
    return response.data;
  },
};

import { backendClient } from "../client";
import type {
  Service,
  CreateServicePayload,
  CreateVendor,
  CreateVendorPayload,
} from "../types";

export const vendorsService = {
  services: {
    getAll: async (): Promise<Service[]> => {
      const response = await backendClient.get("/vendors/services");
      return response.data;
    },

    create: async (data: CreateServicePayload): Promise<Service> => {
      const response = await backendClient.post("/vendors/services", data);
      return response.data;
    },
  },

  vendors: {
    getAll: async (search?: string): Promise<CreateVendor[]> => {
      const params = search ? { search } : {};
      const response = await backendClient.get("/vendors/vendors/create/", {
        params,
      });
      return response.data;
    },

    getById: async (vendorId: string): Promise<CreateVendor> => {
      const response = await backendClient.get(
        `/vendors/vendors/create/${vendorId}/`
      );
      return response.data;
    },

    create: async (data: CreateVendorPayload): Promise<CreateVendor> => {
      const response = await backendClient.post(
        "/vendors/vendors/create/",
        data
      );
      return response.data;
    },

    update: async (
      vendorId: string,
      data: Partial<CreateVendorPayload>
    ): Promise<CreateVendor> => {
      const response = await backendClient.put(
        `/vendors/vendors/create/${vendorId}/`,
        data
      );
      return response.data;
    },

    partialUpdate: async (
      vendorId: string,
      data: Partial<CreateVendorPayload>
    ): Promise<CreateVendor> => {
      const response = await backendClient.patch(
        `/vendors/vendors/create/${vendorId}/`,
        data
      );
      return response.data;
    },

    delete: async (vendorId: string): Promise<void> => {
      await backendClient.delete(`/vendors/vendors/create/${vendorId}/`);
    },
  },
};

import { backendClient } from "../client";
import type {
  ComplianceCheck,
  CreateComplianceCheckPayload,
  TradeDocument,
  CreateTradeDocumentPayload,
} from "../types";

export const documentsService = {
  compliance: {
    getAll: async (): Promise<ComplianceCheck[]> => {
      const response = await backendClient.get("/documents/compliance/");
      return response.data;
    },

    getById: async (id: number): Promise<ComplianceCheck> => {
      const response = await backendClient.get(`/documents/compliance/${id}/`);
      return response.data;
    },

    create: async (
      data: CreateComplianceCheckPayload
    ): Promise<ComplianceCheck> => {
      const response = await backendClient.post("/documents/compliance/", data);
      return response.data;
    },

    update: async (
      id: number,
      data: Partial<CreateComplianceCheckPayload>
    ): Promise<ComplianceCheck> => {
      const response = await backendClient.put(
        `/documents/compliance/${id}/`,
        data
      );
      return response.data;
    },

    partialUpdate: async (
      id: number,
      data: Partial<CreateComplianceCheckPayload>
    ): Promise<ComplianceCheck> => {
      const response = await backendClient.patch(
        `/documents/compliance/${id}/`,
        data
      );
      return response.data;
    },

    delete: async (id: number): Promise<void> => {
      await backendClient.delete(`/documents/compliance/${id}/`);
    },
  },

  tradeDocs: {
    getAll: async (): Promise<TradeDocument[]> => {
      const response = await backendClient.get("/documents/trade-docs/");
      return response.data;
    },

    getById: async (id: number): Promise<TradeDocument> => {
      const response = await backendClient.get(`/documents/trade-docs/${id}/`);
      return response.data;
    },

    create: async (
      data: CreateTradeDocumentPayload
    ): Promise<TradeDocument> => {
      const response = await backendClient.post("/documents/trade-docs/", data);
      return response.data;
    },

    update: async (
      id: number,
      data: Partial<CreateTradeDocumentPayload>
    ): Promise<TradeDocument> => {
      const response = await backendClient.put(
        `/documents/trade-docs/${id}/`,
        data
      );
      return response.data;
    },

    partialUpdate: async (
      id: number,
      data: Partial<CreateTradeDocumentPayload>
    ): Promise<TradeDocument> => {
      const response = await backendClient.patch(
        `/documents/trade-docs/${id}/`,
        data
      );
      return response.data;
    },

    delete: async (id: number): Promise<void> => {
      await backendClient.delete(`/documents/trade-docs/${id}/`);
    },
  },
};

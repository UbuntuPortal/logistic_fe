import { backendClient } from "../client";
import type {
  Workflow,
  CreateWorkflowPayload,
  UpdateWorkflowStatusPayload,
  FinanceStep,
  CreateFinanceStepPayload,
  LogisticsStep,
  CreateLogisticsStepPayload,
} from "../types";

export const workflowsService = {
  workflows: {
    getAll: async (): Promise<Workflow[]> => {
      const response = await backendClient.get("/workflow/workflows/");
      return response.data;
    },

    getById: async (id: string): Promise<Workflow> => {
      const response = await backendClient.get(`/workflow/workflows/${id}/`);
      return response.data;
    },

    create: async (data: CreateWorkflowPayload): Promise<Workflow> => {
      const response = await backendClient.post("/workflow/workflows/", data);
      return response.data;
    },

    update: async (
      id: string,
      data: Partial<CreateWorkflowPayload>
    ): Promise<Workflow> => {
      const response = await backendClient.put(
        `/workflow/workflows/${id}/`,
        data
      );
      return response.data;
    },

    partialUpdate: async (
      id: string,
      data: Partial<CreateWorkflowPayload>
    ): Promise<Workflow> => {
      const response = await backendClient.patch(
        `/workflow/workflows/${id}/`,
        data
      );
      return response.data;
    },

    delete: async (id: string): Promise<void> => {
      await backendClient.delete(`/workflow/workflows/${id}/`);
    },

    updateStatus: async (
      id: string,
      data: UpdateWorkflowStatusPayload
    ): Promise<Workflow> => {
      const response = await backendClient.patch(
        `/workflow/workflows/${id}/status/`,
        data
      );
      return response.data;
    },
  },

  financeSteps: {
    getAll: async (): Promise<FinanceStep[]> => {
      const response = await backendClient.get("/workflow/finance-steps/");
      return response.data;
    },

    getById: async (id: string): Promise<FinanceStep> => {
      const response = await backendClient.get(
        `/workflow/finance-steps/${id}/`
      );
      return response.data;
    },

    create: async (data: CreateFinanceStepPayload): Promise<FinanceStep> => {
      const response = await backendClient.post(
        "/workflow/finance-steps/",
        data
      );
      return response.data;
    },

    update: async (
      id: string,
      data: Partial<CreateFinanceStepPayload>
    ): Promise<FinanceStep> => {
      const response = await backendClient.put(
        `/workflow/finance-steps/${id}/`,
        data
      );
      return response.data;
    },

    partialUpdate: async (
      id: string,
      data: Partial<CreateFinanceStepPayload>
    ): Promise<FinanceStep> => {
      const response = await backendClient.patch(
        `/workflow/finance-steps/${id}/`,
        data
      );
      return response.data;
    },

    delete: async (id: string): Promise<void> => {
      await backendClient.delete(`/workflow/finance-steps/${id}/`);
    },
  },

  logisticsSteps: {
    getAll: async (): Promise<LogisticsStep[]> => {
      const response = await backendClient.get("/workflow/logistics-steps/");
      return response.data;
    },

    getById: async (id: string): Promise<LogisticsStep> => {
      const response = await backendClient.get(
        `/workflow/logistics-steps/${id}/`
      );
      return response.data;
    },

    create: async (
      data: CreateLogisticsStepPayload
    ): Promise<LogisticsStep> => {
      const response = await backendClient.post(
        "/workflow/logistics-steps/",
        data
      );
      return response.data;
    },

    update: async (
      id: string,
      data: Partial<CreateLogisticsStepPayload>
    ): Promise<LogisticsStep> => {
      const response = await backendClient.patch(
        `/workflow/logistics-steps/${id}/`,
        data
      );
      return response.data;
    },

    partialUpdate: async (
      id: string,
      data: Partial<CreateLogisticsStepPayload>
    ): Promise<LogisticsStep> => {
      const response = await backendClient.patch(
        `/workflow/logistics-steps/${id}/`,
        data
      );
      return response.data;
    },

    delete: async (id: string): Promise<void> => {
      await backendClient.delete(`/workflow/logistics-steps/${id}/`);
    },
  },
};

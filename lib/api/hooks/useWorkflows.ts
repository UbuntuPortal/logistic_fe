import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { workflowsService } from "../services";
import type {
  CreateWorkflowPayload,
  UpdateWorkflowStatusPayload,
  CreateFinanceStepPayload,
  CreateLogisticsStepPayload,
} from "../types";

export const useWorkflows = () => {
  return useQuery({
    queryKey: ["workflows"],
    queryFn: workflowsService.workflows.getAll,
    staleTime: 5 * 60 * 1000,
  });
};

export const useWorkflow = (id: string) => {
  return useQuery({
    queryKey: ["workflows", id],
    queryFn: () => workflowsService.workflows.getById(id),
    enabled: !!id,
  });
};

export const useCreateWorkflow = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateWorkflowPayload) =>
      workflowsService.workflows.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workflows"] });
    },
  });
};

export const useUpdateWorkflow = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Partial<CreateWorkflowPayload>;
    }) => workflowsService.workflows.partialUpdate(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["workflows"] });
      queryClient.invalidateQueries({ queryKey: ["workflows", variables.id] });
    },
  });
};

export const useUpdateWorkflowStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: UpdateWorkflowStatusPayload;
    }) => workflowsService.workflows.updateStatus(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["workflows"] });
      queryClient.invalidateQueries({ queryKey: ["workflows", variables.id] });
    },
  });
};

export const useDeleteWorkflow = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => workflowsService.workflows.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workflows"] });
    },
  });
};

export const useFinanceSteps = () => {
  return useQuery({
    queryKey: ["workflows", "finance-steps"],
    queryFn: workflowsService.financeSteps.getAll,
    staleTime: 5 * 60 * 1000,
  });
};

export const useFinanceStep = (id: string) => {
  return useQuery({
    queryKey: ["workflows", "finance-steps", id],
    queryFn: () => workflowsService.financeSteps.getById(id),
    enabled: !!id,
  });
};

export const useCreateFinanceStep = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateFinanceStepPayload) =>
      workflowsService.financeSteps.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["workflows", "finance-steps"],
      });
    },
  });
};

export const useUpdateFinanceStep = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Partial<CreateFinanceStepPayload>;
    }) => workflowsService.financeSteps.partialUpdate(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["workflows", "finance-steps"],
      });
      queryClient.invalidateQueries({
        queryKey: ["workflows", "finance-steps", variables.id],
      });
    },
  });
};

export const useDeleteFinanceStep = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => workflowsService.financeSteps.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["workflows", "finance-steps"],
      });
    },
  });
};

export const useLogisticsSteps = () => {
  return useQuery({
    queryKey: ["workflows", "logistics-steps"],
    queryFn: workflowsService.logisticsSteps.getAll,
    staleTime: 5 * 60 * 1000,
  });
};

export const useLogisticsStep = (id: string) => {
  return useQuery({
    queryKey: ["workflows", "logistics-steps", id],
    queryFn: () => workflowsService.logisticsSteps.getById(id),
    enabled: !!id,
  });
};

export const useCreateLogisticsStep = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateLogisticsStepPayload) =>
      workflowsService.logisticsSteps.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["workflows", "logistics-steps"],
      });
    },
  });
};

export const useUpdateLogisticsStep = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Partial<CreateLogisticsStepPayload>;
    }) => workflowsService.logisticsSteps.partialUpdate(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["workflows", "logistics-steps"],
      });
      queryClient.invalidateQueries({
        queryKey: ["workflows", "logistics-steps", variables.id],
      });
    },
  });
};

export const useDeleteLogisticsStep = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => workflowsService.logisticsSteps.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["workflows", "logistics-steps"],
      });
    },
  });
};

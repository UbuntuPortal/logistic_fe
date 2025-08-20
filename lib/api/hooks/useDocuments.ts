import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { documentsService } from "../services";
import type {
  CreateComplianceCheckPayload,
  CreateTradeDocumentPayload,
} from "../types";

export const useComplianceChecks = () => {
  return useQuery({
    queryKey: ["documents", "compliance"],
    queryFn: documentsService.compliance.getAll,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useComplianceCheck = (id: number) => {
  return useQuery({
    queryKey: ["documents", "compliance", id],
    queryFn: () => documentsService.compliance.getById(id),
    enabled: !!id,
  });
};

export const useCreateComplianceCheck = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateComplianceCheckPayload) =>
      documentsService.compliance.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents", "compliance"] });
    },
  });
};

export const useUpdateComplianceCheck = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: Partial<CreateComplianceCheckPayload>;
    }) => documentsService.compliance.partialUpdate(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["documents", "compliance"] });
      queryClient.invalidateQueries({
        queryKey: ["documents", "compliance", variables.id],
      });
    },
  });
};

export const useDeleteComplianceCheck = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => documentsService.compliance.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents", "compliance"] });
    },
  });
};

export const useTradeDocuments = () => {
  return useQuery({
    queryKey: ["documents", "trade-docs"],
    queryFn: documentsService.tradeDocs.getAll,
    staleTime: 5 * 60 * 1000,
  });
};

export const useTradeDocument = (id: number) => {
  return useQuery({
    queryKey: ["documents", "trade-docs", id],
    queryFn: () => documentsService.tradeDocs.getById(id),
    enabled: !!id,
  });
};

export const useCreateTradeDocument = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateTradeDocumentPayload) =>
      documentsService.tradeDocs.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents", "trade-docs"] });
    },
  });
};

export const useUpdateTradeDocument = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: Partial<CreateTradeDocumentPayload>;
    }) => documentsService.tradeDocs.partialUpdate(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["documents", "trade-docs"] });
      queryClient.invalidateQueries({
        queryKey: ["documents", "trade-docs", variables.id],
      });
    },
  });
};

export const useDeleteTradeDocument = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => documentsService.tradeDocs.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents", "trade-docs"] });
    },
  });
};

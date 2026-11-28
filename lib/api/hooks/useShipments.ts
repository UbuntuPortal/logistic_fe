import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { shipmentsService } from "../services";
import type { CreateShipmentPayload } from "../types";

export const useShipments = () => {
  return useQuery({
    queryKey: ["shipments"],
    queryFn: shipmentsService.getAll,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useSearchShipments = (trackingId?: string) => {
  return useQuery({
    queryKey: ["shipments", "tracking", trackingId],
    queryFn: () => shipmentsService.searchByTrackingId(trackingId ?? ""),
    enabled: !!trackingId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

export const useShipment = (id: string) => {
  return useQuery({
    queryKey: ["shipments", id],
    queryFn: () => shipmentsService.getById(id),
    enabled: !!id,
  });
};

export const useCreateShipment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateShipmentPayload) => shipmentsService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shipments"] });
    },
  });
};

export const useUpdateShipment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Partial<CreateShipmentPayload>;
    }) => shipmentsService.partialUpdate(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["shipments"] });
      queryClient.invalidateQueries({ queryKey: ["shipments", variables.id] });
    },
  });
};

export const useDeleteShipment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => shipmentsService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shipments"] });
    },
  });
};

export const useRunScheduledTask = () => {
  return useMutation({
    mutationFn: () => shipmentsService.runScheduledTask(),
    onSuccess: () => {
      console.log("Scheduled task executed successfully");
    },
  });
};

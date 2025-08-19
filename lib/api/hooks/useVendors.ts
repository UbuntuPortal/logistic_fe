import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { vendorsService } from "../services";
import type { CreateServicePayload, CreateVendorPayload } from "../types";

export const useServices = () => {
  return useQuery({
    queryKey: ["vendors", "services"],
    queryFn: vendorsService.services.getAll,
    staleTime: 10 * 60 * 1000, // 10 minutes - services don't change often
  });
};

export const useCreateService = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateServicePayload) =>
      vendorsService.services.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vendors", "services"] });
    },
  });
};

export const useVendors = (search?: string) => {
  return useQuery({
    queryKey: ["vendors", "vendors", { search }],
    queryFn: () => vendorsService.vendors.getAll(search),
    staleTime: 5 * 60 * 1000,
  });
};

export const useVendor = (vendorId: string) => {
  return useQuery({
    queryKey: ["vendors", "vendors", vendorId],
    queryFn: () => vendorsService.vendors.getById(vendorId),
    enabled: !!vendorId,
  });
};

export const useCreateVendor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateVendorPayload) =>
      vendorsService.vendors.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vendors", "vendors"] });
    },
  });
};

export const useUpdateVendor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      vendorId,
      data,
    }: {
      vendorId: string;
      data: Partial<CreateVendorPayload>;
    }) => vendorsService.vendors.partialUpdate(vendorId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["vendors", "vendors"] });
      queryClient.invalidateQueries({
        queryKey: ["vendors", "vendors", variables.vendorId],
      });
    },
  });
};

export const useDeleteVendor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (vendorId: string) => vendorsService.vendors.delete(vendorId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vendors", "vendors"] });
    },
  });
};

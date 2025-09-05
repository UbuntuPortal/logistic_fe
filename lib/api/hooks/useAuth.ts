import { useMutation } from "@tanstack/react-query";
import { authService } from "../services";
import type { CreateRequestPayload } from "../types";

export const useCreateRequest = () => {
  return useMutation({
    mutationFn: (data: CreateRequestPayload) => authService.createRequest(data),
    onSuccess: data => {
      console.log("Request created successfully:", data);
    },
    onError: error => {
      console.error("Failed to create request:", error);
    },
  });
};

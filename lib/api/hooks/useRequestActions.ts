import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  acceptRequest,
  rejectRequest,
  updateRequest,
  RequestActionResponse,
  RequestUpdatePayload,
} from "../services/requests";
import { toast } from "sonner";

/**
 * Hook for handling request accept/reject actions
 */
export const useRequestActions = () => {
  const queryClient = useQueryClient();

  const acceptMutation = useMutation<RequestActionResponse, Error, string>({
    mutationFn: acceptRequest,
    onSuccess: data => {
      if (data.success) {
        toast.success("Request accepted successfully!");
        // Invalidate and refetch requests data
        queryClient.invalidateQueries({ queryKey: ["requests"] });
      } else {
        toast.error(data.message || "Failed to accept request");
      }
    },
    onError: error => {
      console.error("Accept request error:", error);
      toast.error("Failed to accept request. Please try again.");
    },
  });

  const rejectMutation = useMutation<RequestActionResponse, Error, string>({
    mutationFn: rejectRequest,
    onSuccess: data => {
      if (data.success) {
        toast.success("Request rejected successfully!");
        // Invalidate and refetch requests data
        queryClient.invalidateQueries({ queryKey: ["requests"] });
      } else {
        toast.error(data.message || "Failed to reject request");
      }
    },
    onError: error => {
      console.error("Reject request error:", error);
      toast.error("Failed to reject request. Please try again.");
    },
  });

  const updateMutation = useMutation<
    RequestActionResponse,
    Error,
    { requestId: string; data: RequestUpdatePayload }
  >({
    mutationFn: ({ requestId, data }) => updateRequest(requestId, data),
    onSuccess: data => {
      if (data.success) {
        toast.success("Request updated successfully!");
        // Invalidate and refetch requests data
        queryClient.invalidateQueries({ queryKey: ["requests"] });
        queryClient.invalidateQueries({ queryKey: ["request"] });
      } else {
        toast.error(data.message || "Failed to update request");
      }
    },
    onError: error => {
      console.error("Update request error:", error);
      toast.error("Failed to update request. Please try again.");
    },
  });

  return {
    acceptRequest: acceptMutation.mutate,
    rejectRequest: rejectMutation.mutate,
    updateRequest: updateMutation.mutate,
    isAccepting: acceptMutation.isPending,
    isRejecting: rejectMutation.isPending,
    isUpdating: updateMutation.isPending,
    isLoading:
      acceptMutation.isPending ||
      rejectMutation.isPending ||
      updateMutation.isPending,
  };
};

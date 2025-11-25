import { authClient } from "../client";

export interface RequestActionPayload {
  request: string;
  status: "accepted" | "rejected";
}

export interface RequestActionResponse {
  success: boolean;
  message?: string;
  data?: any;
}

/**
 * Accept or reject a request
 */
export const updateRequestStatus = async (
  requestId: string,
  status: "accepted" | "rejected"
): Promise<RequestActionResponse> => {
  try {
    const payload: RequestActionPayload = {
      request: requestId,
      status: status,
    };

    const response = await authClient.post("/accept-request/", payload);

    return {
      success: true,
      data: response.data,
      message: `Request ${status} successfully`,
    };
  } catch (error: any) {
    console.error(`Error ${status} request:`, error);

    return {
      success: false,
      message:
        error.response?.data?.message ||
        `Failed to ${status.replace("ed", "")} request`,
    };
  }
};

/**
 * Accept a request
 */
export const acceptRequest = async (
  requestId: string
): Promise<RequestActionResponse> => {
  return updateRequestStatus(requestId, "accepted");
};

/**
 * Reject a request
 */
export const rejectRequest = async (
  requestId: string
): Promise<RequestActionResponse> => {
  return updateRequestStatus(requestId, "rejected");
};

/**
 * Update/Edit a request
 */
export const updateRequest = async (
  requestId: string,
  data: any
): Promise<RequestActionResponse> => {
  try {
    const response = await authClient.put(`/requests/${requestId}/`, data);

    return {
      success: true,
      data: response.data,
      message: "Request updated successfully",
    };
  } catch (error: any) {
    console.error("Error updating request:", error);

    return {
      success: false,
      message: error.response?.data?.message || "Failed to update request",
    };
  }
};

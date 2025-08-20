import { authClient } from "../client";
import type { CreateRequestPayload, RequestResponse } from "../types";

export const authService = {
  createRequest: async (
    data: CreateRequestPayload
  ): Promise<RequestResponse> => {
    const response = await authClient.post("/create/", data);
    return response.data;
  },
};

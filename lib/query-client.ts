import { QueryClient } from "@tanstack/react-query";

type ErrorWithResponse = { response?: { status?: number } };

const isClientError = (error: unknown): boolean => {
  if (typeof error !== "object" || error === null || !("response" in error)) {
    return false;
  }
  const { response } = error as ErrorWithResponse;
  const status = response?.status;
  return status !== undefined && status >= 400 && status < 500;
};

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        // Don't retry for 4xx errors
        if (isClientError(error)) {
          return false;
        }
        return failureCount < 3;
      },
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: (failureCount, error) => {
        // Don't retry mutations for 4xx errors
        if (isClientError(error)) {
          return false;
        }
        return failureCount < 2;
      },
    },
  },
});

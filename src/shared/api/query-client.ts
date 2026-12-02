import { QueryClient } from "@tanstack/react-query";
import { getApiErrorStatus } from "./api-error";
import { responseStatuses } from "./response-statuses";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        const status = getApiErrorStatus(error);
        const retryable = status === undefined || status >= responseStatuses.internalServerError;
        return retryable && failureCount < 2;
      },
      staleTime: 5 * 60 * 1000,
      refetchOnWindowFocus: false,
    },
    mutations: { retry: false },
  },
});

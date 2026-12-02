import type { QueryClient, QueryKey } from "@tanstack/react-query";
import { getListChatsChatsGetQueryKey } from "@/shared/api";

export const chatListKey = [...getListChatsChatsGetQueryKey(), "infinite"] as const;
export const chatDetailKey = ["chat-details"] as const;
export const messageHistoryKey = ["chat-messages"] as const;

export const refreshChatQuery = async (client: QueryClient, queryKey: QueryKey) => {
  const filters = { queryKey };
  await client.refetchQueries(
    { ...filters, type: "active", fetchStatus: "fetching" },
    { cancelRefetch: false },
  );
  await client.invalidateQueries(filters, { cancelRefetch: false });
};

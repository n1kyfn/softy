import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { createSocket } from "@/shared/api/socket";
import { chatDetailKey, chatListKey, messageHistoryKey, refreshChatQuery } from "./cache";

export const useChatUpdates = () => {
  const queryClient = useQueryClient();

  useEffect(() => {
    const socket = createSocket();
    const onConnect = () => {
      refreshChatQuery(queryClient, chatListKey);
      refreshChatQuery(queryClient, chatDetailKey);
      refreshChatQuery(queryClient, messageHistoryKey);
    };
    const onChatUpdate = ({ chat_id }: { chat_id: string }) => {
      refreshChatQuery(queryClient, chatListKey);
      refreshChatQuery(queryClient, [...chatDetailKey, chat_id]);
      refreshChatQuery(queryClient, [...messageHistoryKey, chat_id]);
    };

    socket.on("connect", onConnect);
    socket.on("chat:updated", onChatUpdate);
    socket.connect();

    return () => {
      socket.off("connect", onConnect);
      socket.off("chat:updated", onChatUpdate);
      socket.disconnect();
    };
  }, [queryClient]);
};

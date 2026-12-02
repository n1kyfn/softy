import { useInfiniteQuery, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { MessageCircle } from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import { useLoaderData, useParams } from "react-router";
import { chatDetailKey, chatListKey, messageHistoryKey, refreshChatQuery } from "@/entities/chat";
import { MessageComposer } from "@/features/send-message";
import {
  getApiErrorStatus,
  listMessagesChatsChatIdMessagesGet,
  responseStatuses,
  useCreateMessageChatsChatIdMessagesPost,
  useGetChatChatsChatIdGet,
  type MessageCreate,
  type MessagePage,
  type Profile,
} from "@/shared/api";
import { Button } from "@/shared/ui/button";
import { ChatHeader } from "./chat-header";
import styles from "./styles.module.scss";

const timeFormat = new Intl.DateTimeFormat("ru", { hour: "2-digit", minute: "2-digit" });

const Conversation = ({ chatId, userId }: { chatId: string; userId: string }) => {
  const queryClient = useQueryClient();
  const queryKey = [...messageHistoryKey, chatId];
  const historyView = useRef<HTMLDivElement>(null);
  const followLatest = useRef(true);

  const history = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam }) => listMessagesChatsChatIdMessagesGet(chatId, { before: pageParam || undefined }),
    initialPageParam: "",
    getNextPageParam: (page) => page.next_before ?? undefined,
  });
  const send = useCreateMessageChatsChatIdMessagesPost({
    mutation: {
      onSuccess: (message) => {
        queryClient.setQueryData<InfiniteData<MessagePage>>(queryKey, (data) => {
          const firstPage = data?.pages[0];
          if (!data || !firstPage || data.pages.some((page) => page.items.some((item) => item.id === message.id))) {
            return data;
          }

          const items = [...firstPage.items, message].sort((a, b) => a.created_at.localeCompare(b.created_at));
          return {
            ...data,
            pages: [{ ...firstPage, items }, ...data.pages.slice(1)],
          };
        });
        void refreshChatQuery(queryClient, chatListKey);
        void refreshChatQuery(queryClient, queryKey);
      },
    },
  });
  const messages = history.data?.pages.toReversed().flatMap((page) => page.items) ?? [];
  const pending = send.isPending ? send.variables?.data : undefined;
  const pendingId = pending?.client_id;
  const showPending = pending && pendingId && !messages.some((message) => message.client_id === pendingId && message.sender_id === userId);
  const displayedMessages = showPending ? [
    ...messages,
    { id: pendingId, sender_id: userId, content: pending.content, created_at: null },
  ] : messages;
  const latestId = displayedMessages.at(-1)?.id;

  useLayoutEffect(() => {
    const view = historyView.current;
    if (view && followLatest.current) view.scrollTop = view.scrollHeight;
  }, [latestId]);

  const sendMessage = async (data: MessageCreate) => {
    followLatest.current = true;
    await send.mutateAsync({ chatId, data: { ...data, expected_sender_id: userId } });
  };

  return (
    <div className={styles.chat}>
      <div
        ref={historyView}
        className={styles.history}
        onScroll={({ currentTarget: view }) => {
          followLatest.current = view.scrollHeight - view.scrollTop - view.clientHeight < 48;
        }}
      >
        {history.isPending && <p>Загружаем сообщения…</p>}
        {history.isError && (
          <div className={styles.feedback}>
            <p role="alert">Не удалось загрузить сообщения.</p>
            <Button
              type="button"
              variant="outline"
              onClick={() => void (history.isFetchNextPageError ? history.fetchNextPage() : history.refetch())}
            >
              Повторить
            </Button>
          </div>
        )}
        {history.hasNextPage && !history.isFetchNextPageError && (
          <Button type="button" variant="ghost" disabled={history.isFetching} onClick={() => void history.fetchNextPage()}>
            Загрузить предыдущие
          </Button>
        )}
        {history.isSuccess && displayedMessages.length === 0 && <p>Пока нет сообщений</p>}
        <ol className={styles.messages} aria-label="Сообщения">
          {displayedMessages.map((message) => (
            <li
              key={message.id}
              className={styles.message}
              data-own={message.sender_id === userId}
            >
              <p>{message.content}</p>
              {message.created_at
                ? <time dateTime={message.created_at}>{timeFormat.format(new Date(message.created_at))}</time>
                : <span>Отправляется…</span>}
            </li>
          ))}
        </ol>
      </div>
      {history.data && <MessageComposer chatId={chatId} onSend={sendMessage} />}
    </div>
  );
};

const ActiveChat = ({ chatId, userId }: { chatId: string; userId: string }) => {
  const detail = useGetChatChatsChatIdGet(chatId, {
    query: { queryKey: [...chatDetailKey, chatId], staleTime: 0 },
  });
  const status = getApiErrorStatus(detail.error);
  const notFound = status === responseStatuses.notFound || status === responseStatuses.unprocessableEntity;

  if (notFound) {
    return (
      <main className={styles.activeChat} aria-label="Переписка">
        <ChatHeader title="Чат не найден" />
      </main>
    );
  }

  if (!detail.data) {
    return (
      <main className={styles.activeChat} aria-label="Переписка">
        <ChatHeader title={detail.isError ? "Не удалось открыть чат" : "Загружаем чат…"} />
        {detail.isError && (
          <div className={styles.history}>
            <Button type="button" variant="outline" onClick={() => void detail.refetch()}>
              Повторить
            </Button>
          </div>
        )}
      </main>
    );
  }

  return (
    <main className={styles.activeChat} aria-label="Переписка">
      <ChatHeader participant={detail.data.participant} />
      <Conversation chatId={chatId} userId={userId} />
    </main>
  );
};

export const ChatPage = () => {
  const { chatId } = useParams<{ chatId: string }>();
  const user = useLoaderData<Profile>();

  if (chatId) return <ActiveChat key={chatId} chatId={chatId} userId={user.id} />;

  return (
    <main className={styles.conversation} aria-label="Переписка">
      <div className={styles.emptyState}>
        <span className={styles.emptyIcon} aria-hidden="true">
          <MessageCircle size={24} strokeWidth={1.5} />
        </span>
        <h2 className={styles.title}>Чат не выбран</h2>
      </div>
    </main>
  );
};

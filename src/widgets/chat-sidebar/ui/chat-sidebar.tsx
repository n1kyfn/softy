import { useInfiniteQuery } from "@tanstack/react-query";
import { LoaderCircle, MessageCircle } from "lucide-react";
import { generatePath, NavLink } from "react-router";
import { chatListKey } from "@/entities/chat";
import { UserIdentity } from "@/entities/user";
import { EditNicknameDialog } from "@/features/auth";
import { StartChatForm } from "@/features/start-chat";
import { listChatsChatsGet, useGetProfileUsersMeGet } from "@/shared/api";
import { routePaths } from "@/shared/config";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import styles from "./styles.module.scss";

const limit = 20;

export const ChatSidebar = ({ className }: { className?: string }) => {
  const { data: profile } = useGetProfileUsersMeGet();
  const {
    isLoading,
    data,
    isError,
    hasNextPage,
    isSuccess,
    refetch,
    fetchNextPage,
    isFetching,
  } = useInfiniteQuery({
    queryKey: chatListKey,
    queryFn: ({ pageParam }) => listChatsChatsGet({ limit, offset: pageParam }),
    initialPageParam: 0,
    getNextPageParam: (page) =>
      page.items.length < page.limit ? undefined : page.offset + page.limit,
  });
  const items = Array.from(
    new Map(
      data?.pages.flatMap((page) =>
        page.items.map((chat) => [chat.id, chat] as const),
      ),
    ).values(),
  );

  return (
    <aside
      className={cn(styles.sidebar, className)}
      aria-labelledby="chats-heading"
    >
      <header className={styles.header}>
        <div className={styles.toolbar}>
          <h1 id="chats-heading" className={styles.title}>
            <MessageCircle size={21} aria-hidden="true" />
            Softy
          </h1>
          {profile && <EditNicknameDialog key={profile.id} profile={profile} />}
        </div>
        <StartChatForm />
      </header>
      <nav className={styles.chatList} aria-label="Список чатов">
        {isLoading && (
          <div className={styles.loading} role="status">
            <LoaderCircle
              className={styles.spinner}
              size={16}
              aria-hidden="true"
            />
            Загружаем чаты…
          </div>
        )}
        {isSuccess && !items.length && <p>Пока нет чатов</p>}
        {items.map((chat) => (
          <NavLink
            key={chat.id}
            to={generatePath(routePaths.chat, { chatId: chat.id })}
            className={styles.chatLink}
          >
            <UserIdentity user={chat.participant} />
          </NavLink>
        ))}
        {isError && (
          <div className={styles.feedback}>
            <p role="alert">Не удалось загрузить список чатов.</p>
            <Button type="button" variant="outline" onClick={() => refetch()}>
              Повторить
            </Button>
          </div>
        )}
        {hasNextPage && (
          <Button
            type="button"
            variant="ghost"
            disabled={isFetching}
            onClick={() => fetchNextPage()}
          >
            Ещё чаты
          </Button>
        )}
      </nav>
    </aside>
  );
};

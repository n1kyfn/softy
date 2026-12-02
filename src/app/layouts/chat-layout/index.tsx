import { Outlet, useMatch } from "react-router";
import { useChatUpdates } from "@/entities/chat";
import { routePaths } from "@/shared/config";
import { ChatSidebar } from "@/widgets/chat-sidebar";
import styles from "./styles.module.scss";

export const ChatLayout = () => {
  const activeChat = useMatch(routePaths.chat);
  useChatUpdates();

  return (
    <div className={styles.layout} data-view={activeChat ? "detail" : "list"}>
      <ChatSidebar className={styles.sidebar} />
      <div className={styles.detail}>
        <Outlet />
      </div>
    </div>
  );
};

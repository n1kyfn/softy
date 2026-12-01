import { MessageCircle } from "lucide-react";
import styles from "./styles.module.scss";

export const ChatPage = () => {
  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar} aria-labelledby="chats-heading">
        <header className={styles.sidebarHeader}>
          <h1 id="chats-heading" className={styles.title}>
            Чаты
          </h1>
        </header>
        <div className={styles.chatList}>
          <p>Пока нет чатов</p>
        </div>
      </aside>

      <main className={styles.conversation} aria-label="Переписка">
        <div className={styles.emptyState}>
          <span className={styles.emptyIcon} aria-hidden="true">
            <MessageCircle size={24} strokeWidth={1.5} />
          </span>
          <h2 className={styles.title}>Чат не выбран</h2>
        </div>
      </main>
    </div>
  );
};

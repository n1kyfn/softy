import { ArrowLeft } from "lucide-react";
import { Link } from "react-router";
import { UserAvatar } from "@/entities/user";
import type { ChatParticipant } from "@/shared/api";
import { routePaths } from "@/shared/config";
import { buttonVariants } from "@/shared/ui/button";
import styles from "./styles.module.scss";

type ChatHeaderProps = {
  participant?: ChatParticipant;
  title?: string;
};

export const ChatHeader = ({ participant, title }: ChatHeaderProps) => (
  <header className={styles.chatHeader}>
    <Link
      className={buttonVariants({ variant: "ghost", size: "icon-lg", className: styles.back })}
      to={routePaths.settings}
      aria-label="К списку чатов"
    >
      <ArrowLeft aria-hidden="true" />
    </Link>
    {participant && <UserAvatar user={participant} size="lg" />}
    <div className={styles.participant}>
      <h2 className={styles.title}>{participant?.name ?? title}</h2>
      {participant?.nickname && <p className={styles.nickname}>@{participant.nickname}</p>}
    </div>
  </header>
);

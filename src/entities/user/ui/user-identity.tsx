import type { ChatParticipant } from "@/shared/api";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/avatar";
import styles from "./styles.module.scss";

type UserIdentityData = Pick<ChatParticipant, "name" | "nickname" | "avatar_url">;

export const UserAvatar = ({
  user,
  size,
}: {
  user: Pick<UserIdentityData, "name" | "avatar_url">;
  size?: "default" | "sm" | "lg";
}) => {
  const initials = user.name
    .trim()
    .split(/\s+/u)
    .slice(0, 2)
    .map((word) => [...word][0])
    .join("")
    .toUpperCase();

  return (
    <Avatar size={size} aria-hidden="true">
      <AvatarImage src={user.avatar_url} alt="" />
      <AvatarFallback>{initials}</AvatarFallback>
    </Avatar>
  );
};

export const UserIdentity = ({ user }: { user: UserIdentityData }) => (
  <span className={styles.identity}>
    <UserAvatar user={user} />
    <span className={styles.labels}>
      <span className={styles.name}>{user.name}</span>
      {user.nickname && <span className={styles.nickname}>@{user.nickname}</span>}
    </span>
  </span>
);

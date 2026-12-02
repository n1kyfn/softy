import type { Profile } from "@/shared/api/generated/model";
import type { UserPermission } from "./types";

export const hasUserPermission = (user: Profile, permission: UserPermission) =>
  user.permissions.includes(permission);

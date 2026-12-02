import type { Permission, Role } from "@/shared/api/generated/model";

export const UserRole = {
  user: "user",
  admin: "admin",
} as const satisfies { [Key in Role]: Key };

export type UserRole = EnumValue<typeof UserRole>;

export const UserPermission = {
  can_view_own_profile: "can_view_own_profile",
  can_view_chats: "can_view_chats",
  can_list_users: "can_list_users",
} as const satisfies { [Key in Permission]: Key };

export type UserPermission = EnumValue<typeof UserPermission>;

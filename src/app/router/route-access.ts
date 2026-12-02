import { UserPermission, UserRole } from "@/entities/user";
import { routePaths, type RoutePath } from "@/shared/config";

export type RouteAccess = {
  roles: readonly UserRole[];
  permission?: UserPermission;
};

const chatAccess = {
  roles: [UserRole.user, UserRole.admin],
  permission: UserPermission.can_view_chats,
} satisfies RouteAccess;

export const routeAccess = {
  [routePaths.settings]: chatAccess,
  [routePaths.chat]: chatAccess,
} satisfies Partial<Record<RoutePath, RouteAccess>>;

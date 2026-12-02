import { replace, type LoaderFunctionArgs } from "react-router";
import { hasUserPermission, prefetchSelf } from "@/entities/user";
import { routePaths } from "@/shared/config";
import type { RouteAccess } from "../route-access";

export const roleLoader = ({ roles, permission }: RouteAccess) => {
  return async ({ request }: LoaderFunctionArgs) => {
    const user = await prefetchSelf();

    if (user === "session-changed") {
      const { pathname, search } = new URL(request.url);
      return replace(pathname + search);
    }

    if (!user) return replace(routePaths.login);

    if (!roles.includes(user.role) || (permission && !hasUserPermission(user, permission))) {
      return replace(routePaths.forbidden);
    }

    return user;
  };
};

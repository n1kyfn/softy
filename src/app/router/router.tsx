import {
  createBrowserRouter,
  replace,
  type NonIndexRouteObject,
  type RouteObject,
} from "react-router";
import { routePaths, type RoutePath } from "@/shared/config";
import { sessionStore } from "@/shared/lib/localStorage";
import { AuthLayout, MainLayout } from "../layouts";
import { roleLoader } from "./loaders/role-loader";
import { routeAccess } from "./route-access";
import { RouteError } from "./ui/route-error";

type AppRoute = NonIndexRouteObject & { path: RoutePath };
type ProtectedRoute = Omit<AppRoute, "loader"> & {
  path: keyof typeof routeAccess;
};

const withRoleLoaders = (routes: ProtectedRoute[]): RouteObject[] =>
  routes.map((route) => ({
    ...route,
    loader: roleLoader(routeAccess[route.path]),
  }));

const chatRoutes: ProtectedRoute[] = [
  { path: routePaths.settings, lazy: () => import("@/pages/chat") },
  { path: routePaths.chat, lazy: () => import("@/pages/chat") },
];

const authRoutes: AppRoute[] = [
  { path: routePaths.login, lazy: () => import("@/pages/login") },
  { path: routePaths.register, lazy: () => import("@/pages/register") },
];

const statusRoutes: AppRoute[] = [
  { path: routePaths.forbidden, lazy: () => import("@/pages/forbidden") },
  { path: routePaths.notFound, lazy: () => import("@/pages/not-found") },
];

const entryLoader = () =>
  replace(sessionStore.read() ? routePaths.settings : routePaths.login);

export const router = createBrowserRouter([
  {
    path: routePaths.root,
    ErrorBoundary: RouteError,
    HydrateFallback: () => null,
    children: [
      { index: true, loader: entryLoader, Component: () => null },
      { Component: AuthLayout, ErrorBoundary: RouteError, children: authRoutes },
      {
        Component: MainLayout,
        ErrorBoundary: RouteError,
        children: [
          {
            lazy: async () => ({ Component: (await import("../layouts/chat-layout")).ChatLayout }),
            ErrorBoundary: RouteError,
            children: withRoleLoaders(chatRoutes),
          },
        ],
      },
      ...statusRoutes,
    ],
  },
]);

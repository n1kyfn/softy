export enum ERoutePaths {
  Root = "root",
  Chat = "chat",
  Settings = "settings",
  Login = "login",
  Register = "register",
  Forbidden = "forbidden",
  NotFound = "notFound",
}

export const routePaths = {
  [ERoutePaths.Root]: "/",
  [ERoutePaths.Chat]: "/chat/:chatId",
  [ERoutePaths.Settings]: "/settings",
  [ERoutePaths.Login]: "/auth/login",
  [ERoutePaths.Register]: "/auth/register",
  [ERoutePaths.Forbidden]: "/forbidden",
  [ERoutePaths.NotFound]: "*",
} as const satisfies Record<ERoutePaths, string>;

export type RoutePath = EnumValue<typeof routePaths>;

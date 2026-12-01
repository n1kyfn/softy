import { ERoutePaths } from "./enum";

export const routePaths = {
  [ERoutePaths.Chat]: (id: string) => `/settings/${id}`,
  [ERoutePaths.Settings]: "/settings",
  [ERoutePaths.Profile]: "/settings/profile",

  [ERoutePaths.Login]: "/auth/login",
  [ERoutePaths.Register]: "/auth/register",

  [ERoutePaths.Forbidden]: "/forbidden",
  [ERoutePaths.NotFound]: "*",
};

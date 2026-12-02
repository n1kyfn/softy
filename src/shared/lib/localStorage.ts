import { ELSNames } from "../config";

export type Session = {
  user_token: string;
  refresh_token: string | null;
};

export const sessionStore = {
  read: (): Session | null => {
    try {
      const userToken = localStorage.getItem(ELSNames.UserToken);
      const refreshToken = localStorage.getItem(ELSNames.RefreshToken);

      return userToken
        ? { user_token: userToken, refresh_token: refreshToken }
        : null;
    } catch {
      return null;
    }
  },

  save: ({ user_token: userToken, refresh_token: refreshToken }: Session) => {
    if (
      typeof userToken !== "string" ||
      !userToken.trim() ||
      typeof refreshToken !== "string" ||
      !refreshToken.trim()
    ) {
      throw new Error("Missing session credentials");
    }

    const previousRefreshToken = localStorage.getItem(ELSNames.RefreshToken);
    localStorage.setItem(ELSNames.RefreshToken, refreshToken);

    try {
      localStorage.setItem(ELSNames.UserToken, userToken);
    } catch (error) {
      if (previousRefreshToken === null) {
        localStorage.removeItem(ELSNames.RefreshToken);
      } else {
        localStorage.setItem(ELSNames.RefreshToken, previousRefreshToken);
      }

      throw error;
    }
  },

  isCurrent: (session: Session) => {
    const current = sessionStore.read();
    return (
      current?.user_token === session.user_token &&
      current.refresh_token === session.refresh_token
    );
  },

  clear: (session: Session) => {
    if (!sessionStore.isCurrent(session)) return false;

    try {
      localStorage.removeItem(ELSNames.UserToken);
      localStorage.removeItem(ELSNames.RefreshToken);
      return true;
    } catch {
      return !sessionStore.isCurrent(session);
    }
  },
};

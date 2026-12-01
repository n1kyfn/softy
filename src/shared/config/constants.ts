const env = import.meta.env;

export const CONFIG = {
  apiUrl: env.APP_API_URL,
} as const;

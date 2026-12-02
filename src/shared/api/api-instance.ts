import axios, {
  isAxiosError,
  type AxiosError,
  type AxiosRequestConfig,
} from "axios";
import { CONFIG } from "../config";
import { sessionStore } from "../lib/localStorage";
import { queryClient } from "./query-client";
import { responseStatuses } from "./response-statuses";

export const axiosInstance = axios.create({
  baseURL: CONFIG.apiUrl,
});

const isApiRequest = (config: AxiosRequestConfig) => {
  if (typeof window === "undefined" || !CONFIG.apiUrl) return false;

  const pageUrl = window.location.href;
  const requestUrl = axiosInstance.getUri({ ...config, params: undefined });
  return new URL(requestUrl, pageUrl).origin === new URL(CONFIG.apiUrl, pageUrl).origin;
};

axiosInstance.interceptors.request.use((config) => {
  if (config.headers.has("Authorization") || !isApiRequest(config)) return config;

  const session = sessionStore.read();
  if (session) {
    config.headers.set("Authorization", `Bearer ${session.user_token}`);
  }

  return config;
});

axiosInstance.interceptors.response.use(undefined, (error: unknown) => {
  if (
    !isAxiosError(error) ||
    error.response?.status !== responseStatuses.unauthorized ||
    !error.config ||
    !isApiRequest(error.config)
  ) {
    throw error;
  }

  const session = sessionStore.read();
  const authorization = error.config.headers.get("Authorization");
  if (session && authorization === `Bearer ${session.user_token}`) {
    if (sessionStore.clear(session)) queryClient.removeQueries();
  }

  throw error;
});

export const customInstance = async <T>(
  config: AxiosRequestConfig,
  options?: AxiosRequestConfig,
): Promise<T> => {
  const { data } = await axiosInstance.request<T>({ ...config, ...options });
  return data;
};

export type ErrorType<Error> = AxiosError<Error>;

import axios, { type AxiosError, type AxiosRequestConfig } from "axios";
import { CONFIG } from "../config";
import { ELSNames } from "../config/enums";

export const axiosInstance = axios.create({
  baseURL: CONFIG.apiUrl,
});

axiosInstance.interceptors.request.use((config) => {
  if (
    typeof window === "undefined" ||
    !CONFIG.apiUrl ||
    config.headers.has("Authorization")
  ) {
    return config;
  }

  const apiOrigin = new URL(CONFIG.apiUrl, window.location.href).origin;
  const requestUrl = axiosInstance.getUri({ ...config, params: undefined });
  if (new URL(requestUrl, window.location.href).origin !== apiOrigin) {
    return config;
  }

  const token = localStorage.getItem(ELSNames.UserToken);
  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }

  return config;
});

export const customInstance = async <T>(
  config: AxiosRequestConfig,
  options?: AxiosRequestConfig,
): Promise<T> => {
  return await axiosInstance
    .request<T>({ ...config, ...options })
    .then(({ data }) => data);
};

export type ErrorType<Error> = AxiosError<Error>;

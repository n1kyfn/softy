import { isAxiosError } from "axios";

export const getApiErrorStatus = (error: unknown) =>
  isAxiosError(error) ? error.response?.status : undefined;

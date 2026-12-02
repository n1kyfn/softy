import { isAxiosError } from "axios";
import { z } from "zod";
import { emailPattern } from "@/entities/user";
import { responseStatuses } from "@/shared/api";
import type {
  ErrorResponse,
  HTTPValidationError,
  Registration,
} from "@/shared/api/generated/model";

export type AuthFieldName = keyof Registration;
type AuthFieldError = { name: AuthFieldName; message: string };

const HTTP_URL_PATTERN = /^https?:\/\//i;
const INVALID_FIELD_MESSAGES = {
  email: "Укажите корректный адрес электронной почты.",
  name: "Укажите имя длиной от 1 до 100 символов.",
  password: "Проверьте длину пароля.",
  avatar_url: "Укажите корректный URL аватара с http:// или https://.",
} satisfies Record<AuthFieldName, string>;

const isAuthFieldName = (field: unknown): field is AuthFieldName =>
  typeof field === "string" && Object.hasOwn(INVALID_FIELD_MESSAGES, field);

const isValidAvatarUrl = (value: string) => {
  if (!HTTP_URL_PATTERN.test(value) || [...value].length > 2083) {
    return false;
  }

  try {
    return Boolean(new URL(value).hostname);
  } catch {
    return false;
  }
};

const loginSchema = z.object({
  mode: z.literal("login"),
  email: z.string().trim().regex(emailPattern, INVALID_FIELD_MESSAGES.email),
  password: z.string().min(1, "Введите пароль.").refine(
    (value) => [...value].length <= 128,
    "Введите не более 128 символов.",
  ),
});

const registerSchema = loginSchema.extend({
  mode: z.literal("register"),
  name: z.string().trim().refine(
    (value) => value.length > 0 && [...value].length <= 100 && !value.includes("\0"),
    INVALID_FIELD_MESSAGES.name,
  ),
  password: loginSchema.shape.password.refine(
    (value) => [...value].length >= 8,
    "Введите не менее 8 символов.",
  ),
  avatar_url: z.string().trim().refine(isValidAvatarUrl, INVALID_FIELD_MESSAGES.avatar_url),
});

export const authSchema = z.discriminatedUnion("mode", [loginSchema, registerSchema]);
export type AuthFormValues = z.infer<typeof authSchema>;

export const getAuthRequestError = (error: unknown): {
  fields?: AuthFieldError[];
  message?: string;
} => {
  if (!isAxiosError<ErrorResponse | HTTPValidationError>(error)) {
    return { message: "Не удалось отправить форму. Попробуйте ещё раз." };
  }

  switch (error.response?.status) {
    case responseStatuses.unauthorized:
      return { message: "Неверная электронная почта или пароль." };
    case responseStatuses.conflict:
      return { message: "Аккаунт с этой электронной почтой уже существует." };
    case responseStatuses.unprocessableEntity: {
      const detail = error.response.data?.detail;
      const fields = Array.isArray(detail)
        ? detail.flatMap((issue) => {
            const name = issue?.loc?.[1];
            return isAuthFieldName(name) ? [{ name, message: INVALID_FIELD_MESSAGES[name] }] : [];
          })
        : [];

      return fields.length
        ? { fields }
        : { message: "Проверьте данные в форме и попробуйте ещё раз." };
    }
    default:
      return { message: "Сервис недоступен. Попробуйте ещё раз." };
  }
};

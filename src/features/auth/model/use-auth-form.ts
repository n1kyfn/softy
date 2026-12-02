import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useRef, type FormEvent } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import {
  loginAuthLoginPost,
  registerAuthRegisterPost,
} from "@/shared/api/generated/endpoints/auth/auth";
import type { TokenResponse } from "@/shared/api/generated/model";
import { routePaths } from "@/shared/config";
import { sessionStore } from "@/shared/lib/localStorage";
import {
  authSchema,
  getAuthRequestError,
  type AuthFormValues,
} from "./validation";

const authRequestOptions = {
  headers: { Authorization: false },
  timeout: 15_000,
};

export const useAuthForm = (mode: AuthFormValues["mode"]) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const pendingSubmission = useRef<{ dismissed: boolean } | null>(null);
  const form = useForm<AuthFormValues>({
    defaultValues: { mode, email: "", password: "", name: "", avatar_url: "" },
    resolver: zodResolver(authSchema),
  });
  const { isSubmitting } = form.formState;

  const authenticate = async (
    values: AuthFormValues,
    isFormActive: () => boolean,
  ) => {
    if (!isFormActive()) return;

    const credentials = { email: values.email, password: values.password };
    let tokens: TokenResponse;

    try {
      tokens =
        values.mode === "register"
          ? await registerAuthRegisterPost(
              {
                ...credentials,
                name: values.name,
                avatar_url: values.avatar_url,
              },
              authRequestOptions,
            )
          : await loginAuthLoginPost(credentials, authRequestOptions);
    } catch (error) {
      if (!isFormActive()) return;

      const { message, fields } = getAuthRequestError(error);
      if (message) form.setError("root.server", { message });
      fields?.forEach(({ name, message }, index) => {
        form.setError(name, { message }, { shouldFocus: index === 0 });
      });
      return;
    }

    if (!isFormActive()) return;

    try {
      sessionStore.save(tokens);
    } catch {
      form.setError("root.server", {
        message:
          mode === "register"
            ? "Аккаунт создан. Не удалось сохранить сеанс. Нажмите «Войти» ниже."
            : "Не удалось сохранить данные для входа. Попробуйте ещё раз.",
      });
      return;
    }

    queryClient.clear();
    await navigate(routePaths.settings, { replace: true });
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pendingSubmission.current) return;

    const submission = { dismissed: false };
    const formElement = event.currentTarget;
    const formUrl = window.location.href;
    const isFormActive = () =>
      !submission.dismissed &&
      formElement.isConnected &&
      window.location.href === formUrl;

    pendingSubmission.current = submission;
    const submitForm = form.handleSubmit((values) =>
      authenticate(values, isFormActive),
    );
    submitForm(event).finally(() => {
      pendingSubmission.current = null;
    });
  };

  const dismissSubmission = () => {
    if (pendingSubmission.current) pendingSubmission.current.dismissed = true;
  };

  return { form, isSubmitting, submit, dismissSubmission };
};

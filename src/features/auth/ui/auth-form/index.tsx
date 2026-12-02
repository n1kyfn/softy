import { LogIn, UserRoundPlus } from "lucide-react";
import type { MouseEvent } from "react";
import { Controller } from "react-hook-form";
import { Link } from "react-router";
import { routePaths } from "@/shared/config";
import { Alert, AlertDescription } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/shared/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";
import { useAuthForm } from "../../model/use-auth-form";
import type { AuthFieldName, AuthFormValues } from "../../model/validation";
import styles from "./styles.module.scss";

type AuthMode = AuthFormValues["mode"];
type AuthField = {
  name: AuthFieldName;
  label: string;
  type: string;
  autoComplete: string;
  hint?: string;
};

const emailField: AuthField = {
  name: "email",
  label: "Электронная почта",
  type: "email",
  autoComplete: "username",
};

const fieldsByMode: Record<AuthMode, readonly AuthField[]> = {
  login: [
    emailField,
    { name: "password", label: "Пароль", type: "password", autoComplete: "current-password" },
  ],
  register: [
    emailField,
    { name: "name", label: "Имя", type: "text", autoComplete: "name" },
    {
      name: "password",
      label: "Пароль",
      type: "password",
      autoComplete: "new-password",
      hint: "От 8 до 128 символов.",
    },
    { name: "avatar_url", label: "URL аватара", type: "url", autoComplete: "url" },
  ],
};

export const AuthForm = ({ mode }: { mode: AuthMode }) => {
  const { form, isSubmitting, submit, dismissSubmission } = useAuthForm(mode);
  const isRegistration = mode === "register";
  const requestError = form.formState.errors.root?.server?.message;
  const submitLabel = isRegistration ? "Зарегистрироваться" : "Войти";
  const pendingLabel = isRegistration ? "Регистрация…" : "Вход…";
  const SubmitIcon = isRegistration ? UserRoundPlus : LogIn;

  const handleSwitchClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      !event.defaultPrevented &&
      event.button === 0 &&
      !event.altKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.shiftKey
    ) {
      dismissSubmission();
    }
  };

  return (
    <Card className={styles.card}>
      <CardHeader>
        <h1 className={styles.title}>{isRegistration ? "Создать аккаунт" : "Вход"}</h1>
      </CardHeader>
      <CardContent>
        <form
          className={styles.form}
          aria-busy={isSubmitting}
          onSubmit={submit}
          noValidate
        >
          <FieldGroup>
            {fieldsByMode[mode].map(({ name, label, type, autoComplete, hint }) => {
              const id = `auth-${name}`;
              const descriptionId = `${id}-description`;

              return (
                <Controller
                  key={name}
                  name={name}
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={id}>{label}</FieldLabel>
                      <Input
                        {...field}
                        id={id}
                        type={type}
                        autoComplete={autoComplete}
                        aria-invalid={fieldState.invalid}
                        aria-describedby={fieldState.error || hint ? descriptionId : undefined}
                        className={styles.input}
                        onChange={(event) => {
                          field.onChange(event);
                          form.clearErrors("root");
                        }}
                        readOnly={isSubmitting}
                        required
                      />
                      {fieldState.error
                        ? <FieldError id={descriptionId}>{fieldState.error.message}</FieldError>
                        : hint && <FieldDescription id={descriptionId}>{hint}</FieldDescription>}
                    </Field>
                  )}
                />
              );
            })}
          </FieldGroup>
          {requestError && (
            <Alert variant="destructive">
              <AlertDescription>{requestError}</AlertDescription>
            </Alert>
          )}
          <Button className={styles.submit} type="submit" disabled={isSubmitting}>
            <SubmitIcon aria-hidden="true" data-icon="inline-start" />
            {isSubmitting ? pendingLabel : submitLabel}
          </Button>
        </form>
      </CardContent>
      <CardFooter className={styles.footer}>
        <p>
          {isRegistration ? "Уже есть аккаунт?" : "Нет аккаунта?"}{" "}
          <Link
            to={isRegistration ? routePaths.login : routePaths.register}
            onClick={handleSwitchClick}
          >
            {isRegistration ? "Войти" : "Зарегистрироваться"}
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
};

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { MessageCirclePlus, Search } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { href, useNavigate } from "react-router";
import { z } from "zod";
import { chatListKey, refreshChatQuery } from "@/entities/chat";
import {
  emailPattern,
  nicknamePattern,
  nicknamePrefixPattern,
  normalizeNickname,
  UserIdentity,
} from "@/entities/user";
import {
  getApiErrorStatus,
  responseStatuses,
  useCreateChatChatsPost,
  useSearchRecipientsChatsRecipientsGet,
  type ChatCreate,
} from "@/shared/api";
import { routePaths } from "@/shared/config";
import { sessionStore } from "@/shared/lib/localStorage";
import { useDebounceValue } from "@/shared/model";
import { Button } from "@/shared/ui/button";
import { Field, FieldError, FieldLabel } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";
import styles from "./styles.module.scss";

const schema = z.object({
  recipient: z.string().trim().refine(
    (value) => emailPattern.test(value) || nicknamePrefixPattern.test(value),
    "Введите корректный email или никнейм.",
  ),
});

type TStartChatSchema = z.infer<typeof schema>;

export const StartChatForm = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const createChat = useCreateChatChatsPost();
  const { control, register, handleSubmit, setError, reset, formState } = useForm<TStartChatSchema>({
    resolver: zodResolver(schema),
    defaultValues: { recipient: "" },
  });
  const { errors, isSubmitting } = formState;
  const recipient = useWatch({ control, name: "recipient" }).trim();
  const nickname = nicknamePrefixPattern.test(recipient) ? normalizeNickname(recipient) : "";
  const debouncedNickname = useDebounceValue(nickname);
  const showResults = Boolean(nickname) && nickname === debouncedNickname;
  const search = useSearchRecipientsChatsRecipientsGet(
    { nickname: debouncedNickname },
    { query: { enabled: showResults, staleTime: 0, retry: false } },
  );
  const matches = showResults ? search.data ?? [] : [];

  const showRecipientError = (message: string) => {
    setError("recipient", { message }, { shouldFocus: true });
  };

  const startChat = async (data: ChatCreate) => {
    const session = sessionStore.read();
    if (!session) {
      setError("root.server", { message: "Войдите снова, чтобы начать чат." });
      return;
    }

    try {
      const chat = await createChat.mutateAsync({ data });
      if (!sessionStore.isCurrent(session)) return;

      refreshChatQuery(queryClient, chatListKey);
      reset();
      await navigate(href(routePaths.chat, { chatId: chat.id }));
    } catch (error) {
      switch (getApiErrorStatus(error)) {
        case responseStatuses.notFound:
          showRecipientError(data.recipient_nickname && matches.length
            ? "Выберите получателя из списка."
            : "Пользователь не найден.");
          break;
        case responseStatuses.badRequest:
          showRecipientError("Выберите другого пользователя.");
          break;
        case responseStatuses.unprocessableEntity:
          showRecipientError("Введите корректный email или никнейм.");
          break;
        default:
          setError("root.server", { message: "Не удалось создать чат. Попробуйте ещё раз." });
      }
    }
  };

  const submit = handleSubmit(async ({ recipient: value }) => {
    if (emailPattern.test(value)) {
      await startChat({ recipient_email: value });
      return;
    }

    if (!nicknamePattern.test(value)) {
      showRecipientError("Введите полный никнейм или выберите получателя из списка.");
      return;
    }

    await startChat({ recipient_nickname: normalizeNickname(value) });
  });

  return (
    <form className={styles.form} noValidate aria-busy={isSubmitting} onSubmit={submit}>
      <Field data-invalid={Boolean(errors.recipient)}>
        <FieldLabel htmlFor="chat-recipient">Email или никнейм</FieldLabel>
        <div className={styles.search}>
          <Search size={16} aria-hidden="true" />
          <Input
            {...register("recipient")}
            id="chat-recipient"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="name@example.com или @nickname"
            readOnly={isSubmitting}
            aria-invalid={Boolean(errors.recipient)}
            aria-describedby={errors.recipient ? "recipient-error" : undefined}
          />
        </div>
        {errors.recipient && <FieldError id="recipient-error">{errors.recipient.message}</FieldError>}
      </Field>
      {showResults && search.isPending && <p className={styles.feedback} role="status">Ищем получателей…</p>}
      {showResults && search.isError && (
        <div className={styles.searchError}>
          <p className={styles.feedback} role="alert">Не удалось найти получателей.</p>
          <Button type="button" variant="ghost" size="sm" onClick={() => void search.refetch()}>Повторить поиск</Button>
        </div>
      )}
      {showResults && search.isSuccess && !matches.length && !errors.recipient && (
        <p className={styles.feedback} role="status">Совпадений нет.</p>
      )}
      {matches.length > 0 && (
        <ul className={styles.results} aria-label="Найденные получатели">
          {matches.map((match) => (
            <li key={match.id}>
              <Button
                type="button"
                variant="ghost"
                className={styles.result}
                disabled={isSubmitting}
                onClick={handleSubmit(() => startChat({ recipient_id: match.id }))}
              >
                <UserIdentity user={match} />
              </Button>
            </li>
          ))}
        </ul>
      )}
      {errors.root?.server && <FieldError role="alert">{errors.root.server.message}</FieldError>}
      <Button type="submit" variant="outline" disabled={isSubmitting}>
        <MessageCirclePlus aria-hidden="true" data-icon="inline-start" />
        Начать чат
      </Button>
    </form>
  );
};

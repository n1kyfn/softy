import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { SendHorizontal } from "lucide-react";
import { useRef } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { autocompleteChatsChatIdAutocompletePost, type MessageCreate } from "@/shared/api";
import { useDebounceValue } from "@/shared/model";
import { Button } from "@/shared/ui/button";
import { FieldError, FieldLabel } from "@/shared/ui/field";
import { Textarea } from "@/shared/ui/textarea";
import styles from "./styles.module.scss";

const maxLength = 8_000;
const schema = z.object({
  content: z.string().trim().min(1, "Введите сообщение.").max(maxLength),
});

type MessageComposerProps = {
  chatId: string;
  onSend: (message: MessageCreate) => Promise<void>;
};

export const MessageComposer = ({ chatId, onSend }: MessageComposerProps) => {
  const previousAttempt = useRef<MessageCreate | null>(null);
  const { control, register, handleSubmit, setError, setValue, getValues, reset, formState } =
    useForm<z.infer<typeof schema>>({
      resolver: zodResolver(schema),
      defaultValues: { content: "" },
    });
  const draft = useWatch({ control, name: "content" });
  const debouncedDraft = useDebounceValue(draft);
  const { errors, isSubmitting } = formState;
  const canSuggest = draft.trim().length >= 3 && draft.length <= 4_000 &&
    draft === debouncedDraft && !isSubmitting;

  const autocomplete = useQuery({
    queryKey: ["chat-autocomplete", chatId, debouncedDraft],
    queryFn: () => autocompleteChatsChatIdAutocompletePost(chatId, { draft: debouncedDraft }),
    enabled: canSuggest,
    gcTime: 0,
    retry: false,
    refetchOnReconnect: false,
  });
  const suggestion = canSuggest ? autocomplete.data?.suggestion : undefined;

  const sendDraft = async ({ content }: z.infer<typeof schema>) => {
    const message = previousAttempt.current?.content === content
      ? previousAttempt.current
      : { content, client_id: crypto.randomUUID() };
    previousAttempt.current = message;
    try {
      await onSend(message);
      previousAttempt.current = null;
      if (getValues("content").trim() === content) reset();
    } catch {
      setError("root.server", { message: "Не удалось отправить сообщение. Попробуйте ещё раз." });
    }
  };

  const acceptSuggestion = () => {
    if (!suggestion) return;
    const nextDraft = (draft + suggestion).slice(0, maxLength);
    setValue("content", nextDraft, { shouldDirty: true, shouldValidate: true });
  };

  return (
    <form className={styles.form} onSubmit={(event) => void handleSubmit(sendDraft)(event)} noValidate>
      <FieldLabel htmlFor="message-content" className={styles.label}>Сообщение</FieldLabel>
      <div className={styles.controls}>
        <Textarea
          {...register("content")}
          id="message-content"
          rows={2}
          maxLength={maxLength}
          placeholder="Напишите сообщение…"
          aria-invalid={Boolean(errors.content)}
          aria-describedby={errors.content ? "message-error" : undefined}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              if (!isSubmitting) event.currentTarget.form?.requestSubmit();
            }
          }}
        />
        <Button type="submit" disabled={isSubmitting || !draft.trim()}>
          <SendHorizontal aria-hidden="true" data-icon="inline-start" />
          Отправить
        </Button>
      </div>
      {suggestion && (
        <Button className={styles.suggestion} type="button" variant="ghost" onClick={acceptSuggestion}>
          AI-подсказка: {suggestion.trim()}
        </Button>
      )}
      {canSuggest && autocomplete.isError && <p className={styles.hint}>AI-подсказки недоступны.</p>}
      {errors.content && <FieldError id="message-error">{errors.content.message}</FieldError>}
      {errors.root?.server && <FieldError role="alert">{errors.root.server.message}</FieldError>}
    </form>
  );
};

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { Save, UserRoundPen } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { nicknamePattern, normalizeNickname, UserAvatar } from "@/entities/user";
import {
  getApiErrorStatus,
  getGetProfileUsersMeGetQueryKey,
  responseStatuses,
  useUpdateProfileUsersMePatch,
  type Profile,
} from "@/shared/api";
import { sessionStore } from "@/shared/lib/localStorage";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";
import styles from "./styles.module.scss";

const schema = z.object({
  nickname: z.string().trim()
    .regex(nicknamePattern, "Введите никнейм из 3–24 латинских букв, цифр или знаков подчёркивания.")
    .transform(normalizeNickname),
});

export const EditNicknameDialog = ({ profile }: { profile: Profile }) => {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const updateProfile = useUpdateProfileUsersMePatch();
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } =
    useForm<z.input<typeof schema>, unknown, z.output<typeof schema>>({
      resolver: zodResolver(schema),
      defaultValues: { nickname: profile.nickname ?? "" },
    });

  const submit = handleSubmit(async (data) => {
    const session = sessionStore.read();
    if (!session) {
      setError("root.server", { message: "Войдите снова, чтобы сохранить никнейм." });
      return;
    }

    try {
      const updatedProfile = await updateProfile.mutateAsync({ data: { ...data, expected_user_id: profile.id } });
      if (!sessionStore.isCurrent(session) || updatedProfile.id !== profile.id) return;

      queryClient.setQueryData(getGetProfileUsersMeGetQueryKey(), updatedProfile);
      setOpen(false);
    } catch (error) {
      switch (getApiErrorStatus(error)) {
        case responseStatuses.badRequest:
          setError("root.server", { message: "Аккаунт изменился. Откройте профиль снова." });
          break;
        case responseStatuses.conflict:
          setError("nickname", { message: "Этот никнейм уже занят." }, { shouldFocus: true });
          break;
        case responseStatuses.unprocessableEntity:
          setError("nickname", { message: "Проверьте формат никнейма." }, { shouldFocus: true });
          break;
        default:
          setError("root.server", { message: "Не удалось сохранить никнейм. Попробуйте ещё раз." });
      }
    }
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (isSubmitting) return;
        if (nextOpen) reset({ nickname: profile.nickname ?? "" });
        setOpen(nextOpen);
      }}
    >
      <DialogTrigger render={<Button type="button" variant="ghost" size="icon-lg" aria-label="Профиль" />}>
        <UserRoundPen aria-hidden="true" />
      </DialogTrigger>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Профиль</DialogTitle>
          <div className={styles.identity}>
            <UserAvatar user={profile} size="lg" />
            <span>{profile.name}</span>
          </div>
          <DialogDescription>По никнейму вас смогут найти в чатах.</DialogDescription>
        </DialogHeader>
        <form className={styles.form} noValidate aria-busy={isSubmitting} onSubmit={submit}>
          <Field data-invalid={Boolean(errors.nickname)}>
            <FieldLabel htmlFor="profile-nickname">Никнейм</FieldLabel>
            <Input
              {...register("nickname")}
              id="profile-nickname"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="@nickname"
              readOnly={isSubmitting}
              aria-invalid={Boolean(errors.nickname)}
              aria-describedby={errors.nickname ? "profile-nickname-error" : undefined}
            />
            {errors.nickname && <FieldError id="profile-nickname-error">{errors.nickname.message}</FieldError>}
          </Field>
          {errors.root?.server && <FieldError role="alert">{errors.root.server.message}</FieldError>}
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" disabled={isSubmitting} />}>
              Отмена
            </DialogClose>
            <Button type="submit" disabled={isSubmitting}>
              <Save aria-hidden="true" data-icon="inline-start" />
              Сохранить
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

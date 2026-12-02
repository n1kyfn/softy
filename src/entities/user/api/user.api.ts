import { getApiErrorStatus, queryClient, responseStatuses } from "@/shared/api";
import {
  getGetProfileUsersMeGetQueryKey,
  getProfileUsersMeGet,
} from "@/shared/api/generated/endpoints/users/users";
import type { Profile } from "@/shared/api/generated/model";
import { sessionStore } from "@/shared/lib/localStorage";

export const prefetchSelf = async (): Promise<Profile | null | "session-changed"> => {
  const session = sessionStore.read();
  if (!session) return null;

  const profile = await getProfileUsersMeGet().catch((error: unknown) => {
    if (
      !sessionStore.isCurrent(session) ||
      getApiErrorStatus(error) === responseStatuses.unauthorized
    ) {
      return null;
    }
    throw new Error("Не удалось загрузить профиль.");
  });

  if (!sessionStore.isCurrent(session)) {
    return sessionStore.read() ? "session-changed" : null;
  }

  if (profile) queryClient.setQueryData(getGetProfileUsersMeGetQueryKey(), profile);
  return profile;
};

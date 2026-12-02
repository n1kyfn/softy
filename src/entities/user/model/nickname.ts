export const nicknamePattern = /^@?[A-Za-z0-9_]{3,24}$/u;
export const nicknamePrefixPattern = /^@?[A-Za-z0-9_]{1,24}$/u;

export const normalizeNickname = (nickname: string) => nickname.replace(/^@/u, "").toLowerCase();

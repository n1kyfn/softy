/// <reference path="vite/client" />

interface ImportMetaEnv {
  readonly APP_API_URL: string;
}

type EnumValue<T> = T[keyof T];
type EnumKey<T> = keyof T;

type TLiteral<T extends unknown[]> = T[number];
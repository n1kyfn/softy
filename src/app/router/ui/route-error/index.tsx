import { useRevalidator } from "react-router";
import { ErrorFallback } from "../../../ui/error-fallback";

export const RouteError = () => {
  const { revalidate, state } = useRevalidator();

  return (
    <ErrorFallback
      title="Не удалось открыть страницу"
      isRetrying={state === "loading"}
      onRetry={() => revalidate()}
    />
  );
};

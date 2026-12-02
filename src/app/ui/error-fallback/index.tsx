import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import styles from "./styles.module.scss";

type ErrorFallbackProps = {
  title: string;
  onRetry: () => void;
  isRetrying?: boolean;
};

export const ErrorFallback = ({
  title,
  onRetry,
  isRetrying = false,
}: ErrorFallbackProps) => (
  <main className={styles.page}>
    <Alert variant="destructive">
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>
        Проверьте подключение и повторите попытку.
      </AlertDescription>
    </Alert>
    <Button disabled={isRetrying} onClick={() => onRetry()}>
      Повторить
    </Button>
  </main>
);

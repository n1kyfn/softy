import { useEffect } from "react";
import { ErrorBoundary, type FallbackProps } from "react-error-boundary";
import { RouterProvider } from "react-router/dom";
import { ELSNames } from "@/shared/config";
import { TooltipProvider } from "@/shared/ui/tooltip";
import { QueryProvider } from "./providers";
import { router } from "./router";
import { ErrorFallback } from "./ui/error-fallback";

const AppErrorFallback = ({ resetErrorBoundary }: FallbackProps) => (
  <ErrorFallback
    title="Не удалось открыть приложение"
    onRetry={resetErrorBoundary}
  />
);

export const App = () => {
  useEffect(() => {
    const onStorage = ({ key, storageArea }: StorageEvent) => {
      if (storageArea === localStorage && (key === ELSNames.UserToken || key === null)) {
        window.location.reload();
      }
    };

    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return (
    <QueryProvider>
      <TooltipProvider>
        <ErrorBoundary
          FallbackComponent={AppErrorFallback}
          onReset={() => window.location.reload()}
        >
          <RouterProvider router={router} />
        </ErrorBoundary>
      </TooltipProvider>
    </QueryProvider>
  );
};

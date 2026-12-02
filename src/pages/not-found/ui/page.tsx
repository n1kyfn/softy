import { routePaths } from "@/shared/config";
import { StatusPage } from "@/shared/ui/status-page";
import illustration from "../assets/not-found.webp";

export const NotFoundPage = () => (
  <StatusPage
    code="404"
    title="Страница не найдена"
    description="Возможно, адрес изменился или в нём есть опечатка."
    illustration={illustration}
    action={{ label: "На главную", to: routePaths.root }}
  />
);

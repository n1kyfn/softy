import { routePaths } from "@/shared/config";
import { StatusPage } from "@/shared/ui/status-page";
import illustration from "../assets/forbidden.webp";

export const IllustratedForbiddenPage = () => (
  <StatusPage
    code="403"
    title="Доступ ограничен"
    description="У вашей учётной записи нет доступа к этой странице."
    illustration={illustration}
    action={{ label: "Войти в другой аккаунт", to: routePaths.login }}
  />
);

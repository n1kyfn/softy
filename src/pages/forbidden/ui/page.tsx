import { Link } from "react-router";
import { routePaths } from "@/shared/config";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import styles from "./styles.module.scss";

export const ForbiddenPage = () => {
  return (
    <main className={styles.page}>
      <Card>
        <CardHeader>
          <h1>Доступ ограничен</h1>
        </CardHeader>
        <CardContent>
          <p>У вашей учётной записи нет доступа к этой странице.</p>
          <Link to={routePaths.login}>Войти в другой аккаунт</Link>
        </CardContent>
      </Card>
    </main>
  );
};

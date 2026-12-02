import { Outlet } from "react-router";
import styles from "./styles.module.scss";

export const AuthLayout = () => (
  <main className={styles.layout}>
    <Outlet />
  </main>
);

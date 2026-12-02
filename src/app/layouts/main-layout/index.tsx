import { Outlet } from "react-router";
import styles from "./styles.module.scss";

export const MainLayout = () => (
  <div className={styles.layout}>
    <Outlet />
  </div>
);

import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { cn } from "@/shared/lib/utils";
import { buttonVariants } from "../button";
import styles from "./styles.module.scss";

type StatusPageProps = {
  code: string;
  title: string;
  description: string;
  illustration: string;
  action: { label: string; to: string };
};

export const StatusPage = ({
  code,
  title,
  description,
  illustration,
  action,
}: StatusPageProps) => (
  <main className={styles.page} aria-labelledby="status-title">
    <div className={styles.layout}>
      <div className={styles.content}>
        <p className={styles.code}>{code}</p>
        <h1 className={styles.title} id="status-title">
          {title}
        </h1>
        <p className={styles.description}>{description}</p>
        <Link to={action.to} className={cn(buttonVariants({ size: "lg" }), styles.action)}>
          {action.label}
          <ArrowRight className={styles.arrow} aria-hidden="true" />
        </Link>
      </div>
      <div className={styles.illustration} data-status={code}>
        <img src={illustration} alt="" width={1024} height={1024} decoding="async" />
      </div>
    </div>
  </main>
);

import type { ReactNode } from "react";
import { FinanceHeader } from "@/modules/finance";
import styles from "@/modules/finance/dashboard.module.css";
import { RouteWarmup } from "./route-warmup";

export default function ProtectedLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.dashboard}>
      <FinanceHeader />
      {children}
      {process.env.NODE_ENV === "development" && <RouteWarmup />}
    </div>
  );
}

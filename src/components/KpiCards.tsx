import type { TreasuryKpis } from "@/lib/kpis";
import { formatMoney } from "@/lib/money";
import styles from "./KpiCards.module.css";

interface KpiCardsProps {
  kpis: TreasuryKpis;
}

export function KpiCards({ kpis }: KpiCardsProps) {
  return (
    <section className={styles.grid} aria-label="Treasury summary">
      <div className={styles.card}>
        <span className={styles.label}>Total Liquidity</span>
        <strong className={styles.value}>{formatMoney(kpis.totalLiquidityUsd, "USD")}</strong>
        <span className={styles.caption}>mock FX rates</span>
      </div>

      <div className={styles.card}>
        <span className={styles.label}>Pending Wires</span>
        <strong className={styles.value}>{kpis.pendingCount}</strong>
        <span className={styles.caption}>awaiting approval</span>
      </div>

      <div className={styles.card}>
        <span className={styles.label}>Failed / Flagged</span>
        <strong className={`${styles.value} ${kpis.failedOrFlaggedCount > 0 ? styles.alert : ""}`}>
          {kpis.failedOrFlaggedCount}
        </strong>
        <span className={styles.caption}>requires compliance review</span>
      </div>
    </section>
  );
}

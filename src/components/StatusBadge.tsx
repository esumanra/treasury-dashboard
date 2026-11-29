import type { ReconciliationStatus, WireRail, WireStatus } from "@/types/treasury";
import styles from "./StatusBadge.module.css";

type BadgeValue = WireStatus | WireRail | ReconciliationStatus;
type BadgeTone = "green" | "blue" | "amber" | "red" | "orange";

const BADGE_CONFIG: Record<BadgeValue, { label: string; tone: BadgeTone }> = {
  settled: { label: "Settled", tone: "green" },
  approved: { label: "Approved", tone: "blue" },
  pending: { label: "Pending", tone: "amber" },
  failed: { label: "Failed", tone: "red" },
  flagged: { label: "Flagged", tone: "orange" },
  SWIFT: { label: "SWIFT", tone: "blue" },
  ACH: { label: "ACH", tone: "blue" },
  reconciled: { label: "Reconciled", tone: "green" },
  in_review: { label: "In Review", tone: "amber" },
  unreconciled: { label: "Unreconciled", tone: "red" },
};

interface StatusBadgeProps {
  value: BadgeValue;
}

export function StatusBadge({ value }: StatusBadgeProps) {
  const { label, tone } = BADGE_CONFIG[value];
  return <span className={`${styles.badge} ${styles[tone]}`}>{label}</span>;
}

import { createFileRoute } from "@tanstack/react-router";
import { KpiCards } from "@/components/KpiCards";
import { WiresTable } from "@/components/WiresTable";
import {
  useAccountsQuery,
  useApproveWireMutation,
  useWiresQuery,
} from "@/hooks/useTreasuryQueries";
import { computeTreasuryKpis } from "@/lib/kpis";
import styles from "./index.module.css";

export const Route = createFileRoute("/")({ component: WiresPage });

function WiresPage() {
  const wiresQuery = useWiresQuery();
  const accountsQuery = useAccountsQuery();
  const {
    mutate: approveWireMutate,
    isPending: isApproving,
    variables: approvingVariables,
    error: approveError,
  } = useApproveWireMutation();

  if (wiresQuery.isPending || accountsQuery.isPending) {
    return <p className={styles.status}>Loading treasury data...</p>;
  }

  if (wiresQuery.isError || accountsQuery.isError) {
    return (
      <div className={styles.errorBox} role="alert">
        <p>Failed to load treasury data.</p>
        <button
          type="button"
          className={styles.retryBtn}
          onClick={() => {
            void wiresQuery.refetch();
            void accountsQuery.refetch();
          }}
        >
          Retry
        </button>
      </div>
    );
  }

  const kpis = computeTreasuryKpis(accountsQuery.data, wiresQuery.data);
  const approvingId = isApproving ? (approvingVariables ?? null) : null;

  return (
    <div>
      <h1 className={styles.heading}>Wire Transfers</h1>
      {approveError && (
        <p className={styles.errorBanner} role="alert">
          {approveError.message}
        </p>
      )}
      <KpiCards kpis={kpis} />
      <WiresTable
        wires={wiresQuery.data}
        approvingId={approvingId}
        onApprove={(wireId) => approveWireMutate(wireId)}
      />
    </div>
  );
}

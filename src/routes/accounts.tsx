import { createFileRoute } from "@tanstack/react-router";
import { AccountsTable } from "@/components/AccountsTable";
import kpiStyles from "@/components/KpiCards.module.css";
import { useAccountsQuery } from "@/hooks/useTreasuryQueries";
import { computeAccountSummary } from "@/lib/accounts";
import { formatMoney } from "@/lib/money";
import pageStyles from "./index.module.css";

export const Route = createFileRoute("/accounts")({ component: AccountsPage });

function AccountsPage() {
  const accountsQuery = useAccountsQuery();

  if (accountsQuery.isPending) {
    return <p className={pageStyles.status}>Loading bank accounts...</p>;
  }

  if (accountsQuery.isError) {
    return (
      <div className={pageStyles.errorBox} role="alert">
        <p>Failed to load bank accounts.</p>
        <button
          type="button"
          className={pageStyles.retryBtn}
          onClick={() => void accountsQuery.refetch()}
        >
          Retry
        </button>
      </div>
    );
  }

  const summary = computeAccountSummary(accountsQuery.data);

  return (
    <div>
      <h1 className={pageStyles.heading}>Global Bank Accounts</h1>

      <section className={kpiStyles.grid} aria-label="Bank accounts summary">
        <div className={kpiStyles.card}>
          <span className={kpiStyles.label}>Total Liquidity</span>
          <strong className={kpiStyles.value}>
            {formatMoney(summary.totalLiquidityUsd, "USD")}
          </strong>
          <span className={kpiStyles.caption}>mock FX rates</span>
        </div>

        <div className={kpiStyles.card}>
          <span className={kpiStyles.label}>Reconciled Accounts</span>
          <strong className={kpiStyles.value}>
            {summary.reconciledCount} / {summary.totalAccounts}
          </strong>
          <span className={kpiStyles.caption}>up to date</span>
        </div>

        <div className={kpiStyles.card}>
          <span className={kpiStyles.label}>Needs Attention</span>
          <strong
            className={`${kpiStyles.value} ${summary.attentionCount > 0 ? kpiStyles.alert : ""}`}
          >
            {summary.attentionCount}
          </strong>
          <span className={kpiStyles.caption}>in review or unreconciled</span>
        </div>
      </section>

      <AccountsTable accounts={accountsQuery.data} />
    </div>
  );
}

import { useState } from "react";
import {
  createColumnHelper,
  createSortedRowModel,
  rowSortingFeature,
  sortFn_alphanumeric,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import type { SortingState } from "@tanstack/react-table";
import Decimal from "decimal.js";
import { StatusBadge } from "@/components/StatusBadge";
import { filterAccounts } from "@/lib/accounts";
import type { CurrencyFilter, ReconciliationFilter } from "@/lib/accounts";
import { convertToUsd } from "@/lib/kpis";
import { formatMoney } from "@/lib/money";
import type { BankAccount, DecimalString } from "@/types/treasury";
import styles from "./WiresTable.module.css";

interface AccountRow extends BankAccount {
  usdBalance: DecimalString;
}

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric },
});

const columnHelper = createColumnHelper<typeof features, AccountRow>();

const columns = columnHelper.columns([
  columnHelper.accessor("id", {
    header: "Account ID",
    cell: (info) => <span className={styles.mono}>{info.getValue()}</span>,
  }),
  columnHelper.accessor("name", {
    header: "Account",
  }),
  columnHelper.accessor("bank", {
    header: "Bank",
  }),
  columnHelper.accessor("country", {
    header: "Country",
  }),
  columnHelper.accessor("balance", {
    header: "Local Balance",
    sortFn: (rowA, rowB) => new Decimal(rowA.original.balance).comparedTo(rowB.original.balance),
    cell: (info) => (
      <span className={styles.amount}>
        {formatMoney(info.row.original.balance, info.row.original.currency)}
      </span>
    ),
  }),
  columnHelper.accessor("usdBalance", {
    header: "USD Equiv.",
    sortFn: (rowA, rowB) =>
      new Decimal(rowA.original.usdBalance).comparedTo(rowB.original.usdBalance),
    cell: (info) => <span className={styles.amount}>{formatMoney(info.getValue(), "USD")}</span>,
  }),
  columnHelper.accessor("reconciliationStatus", {
    header: "Reconciliation",
    cell: (info) => <StatusBadge value={info.row.original.reconciliationStatus} />,
  }),
  columnHelper.accessor("lastReconciledAt", {
    header: "Last Reconciled (UTC)",
    sortFn: (rowA, rowB) =>
      (rowA.original.lastReconciledAt ?? "").localeCompare(rowB.original.lastReconciledAt ?? ""),
    cell: (info) => {
      const value = info.getValue();
      return (
        <span className={styles.mono}>
          {value ? new Date(value).toISOString().slice(0, 16).replace("T", " ") : "Never"}
        </span>
      );
    },
  }),
]);

const RIGHT_ALIGNED_COLUMNS = new Set(["balance", "usdBalance"]);

interface AccountsTableProps {
  accounts: readonly BankAccount[];
}

export function AccountsTable({ accounts }: AccountsTableProps) {
  const [reconciliationFilter, setReconciliationFilter] = useState<ReconciliationFilter>("all");
  const [currencyFilter, setCurrencyFilter] = useState<CurrencyFilter>("all");
  const [sorting, setSorting] = useState<SortingState>([{ id: "usdBalance", desc: true }]);

  const rows: AccountRow[] = filterAccounts(accounts, reconciliationFilter, currencyFilter).map(
    (account) => ({
      ...account,
      usdBalance: convertToUsd(account.balance, account.currency).toFixed(2),
    }),
  );

  const table = useTable({
    features,
    columns,
    data: rows,
    state: { sorting },
    onSortingChange: setSorting,
  });

  return (
    <section className={styles.panel} aria-label="Global bank accounts table">
      <div className={styles.toolbar}>
        <label className={styles.filterGroup}>
          <span className={styles.filterLabel}>Reconciliation</span>
          <select
            className={styles.select}
            value={reconciliationFilter}
            onChange={(e) => setReconciliationFilter(e.target.value as ReconciliationFilter)}
          >
            <option value="all">All</option>
            <option value="reconciled">Reconciled</option>
            <option value="in_review">In Review</option>
            <option value="unreconciled">Unreconciled</option>
          </select>
        </label>

        <label className={styles.filterGroup}>
          <span className={styles.filterLabel}>Currency</span>
          <select
            className={styles.select}
            value={currencyFilter}
            onChange={(e) => setCurrencyFilter(e.target.value as CurrencyFilter)}
          >
            <option value="all">All</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
            <option value="JPY">JPY</option>
            <option value="CHF">CHF</option>
            <option value="SGD">SGD</option>
          </select>
        </label>

        <span className={styles.count}>{rows.length} accounts</span>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const canSort = header.column.getCanSort();
                  const sorted = header.column.getIsSorted();
                  const isRight = RIGHT_ALIGNED_COLUMNS.has(header.column.id);
                  return (
                    <th key={header.id} className={isRight ? styles.right : undefined}>
                      {canSort ? (
                        <button
                          type="button"
                          className={styles.sortBtn}
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          <table.FlexRender header={header} />
                          <span className={styles.sortIcon} aria-hidden="true">
                            {sorted === "asc" ? " ▲" : sorted === "desc" ? " ▼" : ""}
                          </span>
                        </button>
                      ) : (
                        <table.FlexRender header={header} />
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className={styles.empty}>
                  No bank accounts match your filters.
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr key={row.id}>
                  {row.getAllCells().map((cell) => (
                    <td
                      key={cell.id}
                      className={
                        RIGHT_ALIGNED_COLUMNS.has(cell.column.id) ? styles.right : undefined
                      }
                    >
                      <table.FlexRender cell={cell} />
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

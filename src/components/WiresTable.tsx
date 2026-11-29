import { useState } from "react";
import {
  createColumnHelper,
  createPaginatedRowModel,
  createSortedRowModel,
  rowPaginationFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import Decimal from "decimal.js";
import { StatusBadge } from "@/components/StatusBadge";
import { formatMoney } from "@/lib/money";
import type { WireStatus, WireTransfer } from "@/types/treasury";
import styles from "./WiresTable.module.css";

type StatusFilter = "all" | WireStatus;

const features = tableFeatures({
  rowSortingFeature,
  rowPaginationFeature,
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric },
});

const columnHelper = createColumnHelper<typeof features, WireTransfer>();

interface ApproveActionProps {
  wireId: string;
  status: WireStatus;
  isApproving: boolean;
  onApprove: (id: string) => void;
}

function ApproveAction({ wireId, status, isApproving, onApprove }: ApproveActionProps) {
  if (status !== "pending") {
    return <span className={styles.dash}>—</span>;
  }

  return (
    <button
      type="button"
      className={styles.approveBtn}
      disabled={isApproving}
      onClick={() => onApprove(wireId)}
    >
      {isApproving ? "Approving..." : "Approve"}
    </button>
  );
}

function formatTimestamp(iso: string): string {
  return new Date(iso).toISOString().slice(0, 16).replace("T", " ");
}

interface WiresTableProps {
  wires: readonly WireTransfer[];
  approvingId: string | null;
  onApprove: (id: string) => void;
}

export function WiresTable({ wires, approvingId, onApprove }: WiresTableProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [sorting, setSorting] = useState<SortingState>([{ id: "createdAt", desc: true }]);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const query = search.trim().toLowerCase();
  const filteredWires = wires.filter((wire) => {
    if (statusFilter !== "all" && wire.status !== statusFilter) {
      return false;
    }
    if (!query) {
      return true;
    }
    return (
      wire.id.toLowerCase().includes(query) ||
      wire.beneficiary.toLowerCase().includes(query) ||
      wire.reference.toLowerCase().includes(query)
    );
  });

  const columns = columnHelper.columns([
    columnHelper.accessor("id", {
      header: "ID",
      cell: (info) => <span className={styles.mono}>{info.getValue()}</span>,
    }),
    columnHelper.accessor("beneficiary", {
      header: "Beneficiary",
    }),
    columnHelper.accessor("rail", {
      header: "Rail",
      cell: (info) => <StatusBadge value={info.row.original.rail} />,
    }),
    columnHelper.accessor("amount", {
      header: "Amount",
      sortFn: (rowA, rowB) => new Decimal(rowA.original.amount).comparedTo(rowB.original.amount),
      cell: (info) => (
        <span className={styles.amount}>
          {formatMoney(info.row.original.amount, info.row.original.currency)}
        </span>
      ),
    }),
    columnHelper.accessor("currency", {
      header: "Currency",
    }),
    columnHelper.accessor("status", {
      header: "Status",
      cell: (info) => <StatusBadge value={info.row.original.status} />,
    }),
    columnHelper.accessor("createdAt", {
      header: "Created (UTC)",
      cell: (info) => <span className={styles.mono}>{formatTimestamp(info.getValue())}</span>,
    }),
    columnHelper.display({
      id: "actions",
      header: "Action",
      enableSorting: false,
      cell: (info) => (
        <ApproveAction
          wireId={info.row.original.id}
          status={info.row.original.status}
          isApproving={approvingId === info.row.original.id}
          onApprove={onApprove}
        />
      ),
    }),
  ]);

  const table = useTable({
    features,
    columns,
    data: filteredWires,
    state: { sorting, pagination },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
  });

  const pageCount = table.getPageCount();

  return (
    <section className={styles.panel} aria-label="Wire transfers table">
      <div className={styles.toolbar}>
        <label className={styles.filterGroup}>
          <span className={styles.filterLabel}>Status</span>
          <select
            className={styles.select}
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as StatusFilter);
              setPagination((prev) => ({ ...prev, pageIndex: 0 }));
            }}
          >
            <option value="all">All</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="settled">Settled</option>
            <option value="failed">Failed</option>
            <option value="flagged">Flagged</option>
          </select>
        </label>

        <input
          type="search"
          className={styles.search}
          placeholder="Search by ID, beneficiary, or reference..."
          aria-label="Search wire transfers"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPagination((prev) => ({ ...prev, pageIndex: 0 }));
          }}
        />

        <span className={styles.count}>{filteredWires.length} transfers</span>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const canSort = header.column.getCanSort();
                  const sorted = header.column.getIsSorted();
                  const isRight = header.column.id === "amount";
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
                  No wire transfers match your filters.
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr key={row.id}>
                  {row.getAllCells().map((cell) => (
                    <td
                      key={cell.id}
                      className={cell.column.id === "amount" ? styles.right : undefined}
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

      <div className={styles.pagination}>
        <button
          type="button"
          className={styles.pageBtn}
          disabled={!table.getCanPreviousPage()}
          onClick={() => table.previousPage()}
        >
          Previous
        </button>
        <span className={styles.pageInfo}>
          Page {pageCount === 0 ? 0 : pagination.pageIndex + 1} of {pageCount}
        </span>
        <button
          type="button"
          className={styles.pageBtn}
          disabled={!table.getCanNextPage()}
          onClick={() => table.nextPage()}
        >
          Next
        </button>
      </div>
    </section>
  );
}

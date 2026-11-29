# Treasury Dashboard

A lightweight corporate treasury dashboard for monitoring SWIFT/ACH wire transfers, multi-currency liquidity, and global bank account reconciliations.

## Features

- **Wire Transfers Overview (`/`):** Real-time KPI summary cards (Total Liquidity in USD, Pending Wires, Failed/Flagged Compliance) and an interactive data grid with status filtering, search, exact decimal sorting, pagination, and wire approval workflow.
- **Global Bank Accounts (`/accounts`):** Multi-currency account directory with local balances, USD equivalents (using explicitly labeled mock FX rates), and reconciliation status tracking.
- **Theme Support:** Light/Dark mode persisted via Zustand and CSS custom properties.

## Architecture & Tech Stack

- **React 19 + React Compiler** (`reactCompilerPreset`) + strict **TypeScript**
- **Vite+ (`vp`)** unified toolchain (dev server, Rolldown build, Oxlint/Oxfmt, Vitest)
- **TanStack Router** — file-based routing with automatic per-route code splitting
- **TanStack Query** — server-state caching, loading/error states, and mutation invalidation
- **TanStack Table v9** — tree-shakeable features (`rowSortingFeature`, `rowPaginationFeature`) and typed column helpers
- **Zustand** — strictly scoped to global UI state (theme preference)
- **decimal.js + `Intl.NumberFormat`** — exact decimal arithmetic for multi-currency totals and per-currency formatting (e.g., 0 decimals for JPY)
- **CSS Modules + CSS Variables** — zero UI-library overhead, consistent design tokens

## Local Development

```bash
vp install
vp dev          # start dev server
vp test         # run Vitest suite
vp check        # type-check + lint + format
pnpm run build  # tsc -b + production build
```

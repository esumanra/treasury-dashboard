import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/accounts")({ component: AccountsPage });

function AccountsPage() {
  return <h1>Bank Accounts</h1>;
}

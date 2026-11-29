import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({ component: WiresPage });

function WiresPage() {
  return <h1>Wire Transfers</h1>;
}

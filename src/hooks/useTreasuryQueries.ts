import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { approveWire, fetchAccounts, fetchWires } from "@/api/treasuryApi";

export const treasuryKeys = {
  wires: ["wires"] as const,
  accounts: ["accounts"] as const,
};

export function useWiresQuery() {
  return useQuery({
    queryKey: treasuryKeys.wires,
    queryFn: fetchWires,
  });
}

export function useAccountsQuery() {
  return useQuery({
    queryKey: treasuryKeys.accounts,
    queryFn: fetchAccounts,
  });
}

export function useApproveWireMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: approveWire,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: treasuryKeys.wires }),
  });
}

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import type { DashboardSummary, CreditCard, PaginatedResponse, Transaction } from "@shared/schema";

const normalizeCardStatus = (status: string | number): string => {
  if (typeof status === "number") {
    return status === 1 ? "active" : "blocked";
  }
  return String(status || "").toLowerCase();
};

export function useDashboard() {
  return useQuery<DashboardSummary>({
    queryKey: ["/dashboard"],
    queryFn: async () => {
      const [cards, transactions] = await Promise.all([
        apiClient.request<CreditCard[]>("/cards").catch(() => [] as CreditCard[]),
        apiClient.request<PaginatedResponse<Transaction>>("/transactions?pageSize=10&page=1")
          .catch(() => ({ data: [], items: [], page: 1, pageSize: 10, totalPages: 0, totalCount: 0 })),
      ]);
      
      const activeCards = cards.filter((c) => normalizeCardStatus(c.status) === "active");
      const totalAvailableCredit = activeCards.reduce((sum, c) => sum + (c.availableCredit || 0), 0);
      const transactionItems = (transactions as any).items || transactions.data || [];
      
      return {
        totalCards: activeCards.length,
        totalAvailableCredit,
        recentTransactionsCount: transactionItems.length,
        lastPayment: transactionItems[0],
      };
    },
  });
}

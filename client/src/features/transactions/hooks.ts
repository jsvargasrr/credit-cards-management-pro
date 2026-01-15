import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import type { Transaction, TransactionsQuery, PaginatedResponse } from "@shared/schema";

interface ApiPaginatedResponse<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalPages: number;
  totalCount: number;
}

const transformResponse = <T>(response: ApiPaginatedResponse<T> | PaginatedResponse<T>): PaginatedResponse<T> => {
  const items = (response as ApiPaginatedResponse<T>).items || (response as PaginatedResponse<T>).data || [];
  return {
    data: items,
    page: response.page,
    pageSize: response.pageSize,
    totalPages: response.totalPages,
    totalCount: response.totalCount,
  };
};

export function useTransactions(query: TransactionsQuery = {}) {
  const params = new URLSearchParams();
  
  if (query.page) params.set("page", query.page.toString());
  if (query.pageSize) params.set("pageSize", query.pageSize.toString());
  if (query.status) params.set("status", String(query.status));
  if (query.cardId) params.set("cardId", query.cardId);
  if (query.dateFrom) params.set("from", query.dateFrom);
  if (query.dateTo) params.set("to", query.dateTo);

  const queryString = params.toString();
  const endpoint = `/transactions${queryString ? `?${queryString}` : ""}`;

  return useQuery<PaginatedResponse<Transaction>>({
    queryKey: ["/transactions", query],
    queryFn: async () => {
      const response = await apiClient.request<ApiPaginatedResponse<Transaction>>(endpoint);
      return transformResponse(response);
    },
  });
}

export function useRecentTransactions(limit: number = 5) {
  return useQuery<PaginatedResponse<Transaction>>({
    queryKey: ["/transactions", "recent", limit],
    queryFn: async () => {
      const response = await apiClient.request<ApiPaginatedResponse<Transaction>>(`/transactions?pageSize=${limit}&page=1`);
      return transformResponse(response);
    },
  });
}

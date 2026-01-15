import { useQuery, useMutation } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { queryClient } from "@/lib/queryClient";
import type { CreditCard, CreateCardRequest, UpdateCardRequest } from "@shared/schema";

export function useCards() {
  return useQuery<CreditCard[]>({
    queryKey: ["/cards"],
    queryFn: () => apiClient.request<CreditCard[]>("/cards"),
  });
}

export function useCard(id: string) {
  return useQuery<CreditCard>({
    queryKey: ["/cards", id],
    queryFn: () => apiClient.request<CreditCard>(`/cards/${id}`),
    enabled: !!id,
  });
}

export function useCreateCard() {
  return useMutation({
    mutationFn: (data: CreateCardRequest) =>
      apiClient.request<CreditCard>("/cards", { method: "POST", body: data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/cards"] });
      queryClient.invalidateQueries({ queryKey: ["/dashboard"] });
    },
  });
}

export function useUpdateCard() {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCardRequest }) =>
      apiClient.request<CreditCard>(`/cards/${id}`, { method: "PUT", body: data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/cards"] });
    },
  });
}

export function useDeleteCard() {
  return useMutation({
    mutationFn: (id: string) =>
      apiClient.request(`/cards/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/cards"] });
      queryClient.invalidateQueries({ queryKey: ["/dashboard"] });
    },
  });
}

export function useToggleCardStatus() {
  return useMutation({
    mutationFn: ({ id, alias, status }: { id: string; alias: string; status: number }) =>
      apiClient.request<CreditCard>(`/cards/${id}`, { method: "PUT", body: { alias, status } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/cards"] });
      queryClient.invalidateQueries({ queryKey: ["/dashboard"] });
    },
  });
}

import { useMutation } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { queryClient } from "@/lib/queryClient";
import type { PaymentRequest, Transaction } from "@shared/schema";

export function useCreatePayment() {
  return useMutation({
    mutationFn: (data: PaymentRequest) =>
      apiClient.request<Transaction>("/payments", { 
        method: "POST", 
        body: data,
        headers: {
          "Idempotency-Key": crypto.randomUUID(),
        },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/transactions"] });
      queryClient.invalidateQueries({ queryKey: ["/cards"] });
      queryClient.invalidateQueries({ queryKey: ["/dashboard"] });
    },
  });
}

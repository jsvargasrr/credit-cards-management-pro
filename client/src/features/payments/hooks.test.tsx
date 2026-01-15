import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useCreatePayment } from './hooks';
import { apiClient } from '@/lib/api-client';
import type { Transaction } from '@shared/schema';

vi.mock('@/lib/api-client', () => ({
  apiClient: {
    request: vi.fn(),
  },
}));

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

const mockTransaction: Transaction = {
  id: 'tx-1',
  userId: 'user-1',
  cardId: 'card-1',
  type: 'Payment',
  amount: 100,
  currency: 'USD',
  status: 'Approved',
  description: 'Test payment',
  createdAt: '2024-01-01T00:00:00Z',
};

describe('useCreatePayment', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should create payment successfully', async () => {
    vi.mocked(apiClient.request).mockResolvedValue(mockTransaction);

    const { result } = renderHook(() => useCreatePayment(), {
      wrapper: createWrapper(),
    });

    const paymentData = {
      cardId: 'card-1',
      amount: 100,
      currency: 'USD',
      description: 'Test payment',
    };

    result.current.mutate(paymentData);

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(apiClient.request).toHaveBeenCalledWith('/payments', {
      method: 'POST',
      body: paymentData,
      headers: expect.objectContaining({
        'Idempotency-Key': expect.any(String),
      }),
    });
  });

  it('should handle payment failure', async () => {
    vi.mocked(apiClient.request).mockRejectedValue(new Error('Insufficient credit'));

    const { result } = renderHook(() => useCreatePayment(), {
      wrapper: createWrapper(),
    });

    const paymentData = {
      cardId: 'card-1',
      amount: 100000,
      currency: 'USD',
      description: 'Test payment',
    };

    result.current.mutate(paymentData);

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error?.message).toBe('Insufficient credit');
  });
});

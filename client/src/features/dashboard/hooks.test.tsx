import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useDashboard } from './hooks';
import { apiClient } from '@/lib/api-client';
import type { CreditCard, Transaction } from '@shared/schema';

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

const mockCards: CreditCard[] = [
  {
    id: '1',
    alias: 'Active Card',
    brand: 1,
    last4: '1234',
    creditLimit: 5000,
    availableCredit: 3000,
    expMonth: 12,
    expYear: 2025,
    status: 1,
  },
  {
    id: '2',
    alias: 'Blocked Card',
    brand: 2,
    last4: '5678',
    creditLimit: 10000,
    availableCredit: 8000,
    expMonth: 6,
    expYear: 2026,
    status: 2,
  },
];

const mockTransaction: Transaction = {
  id: 'tx-1',
  cardId: '1',
  type: 1,
  amount: 100,
  currency: 'USD',
  status: 1,
  description: 'Test payment',
  createdAt: '2024-01-01T00:00:00Z',
};

describe('useDashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should calculate dashboard summary correctly', async () => {
    vi.mocked(apiClient.request)
      .mockResolvedValueOnce(mockCards)
      .mockResolvedValueOnce({
        items: [mockTransaction],
        page: 1,
        pageSize: 10,
        totalPages: 1,
        totalCount: 1,
      });

    const { result } = renderHook(() => useDashboard(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toEqual({
      totalCards: 1,
      totalAvailableCredit: 3000,
      recentTransactionsCount: 1,
      lastPayment: mockTransaction,
    });
  });

  it('should only count active cards (status === 1)', async () => {
    const allActiveCards: CreditCard[] = [
      { ...mockCards[0], id: '1', status: 1, availableCredit: 1000 },
      { ...mockCards[0], id: '2', status: 1, availableCredit: 2000 },
      { ...mockCards[0], id: '3', status: 2, availableCredit: 5000 },
    ];

    vi.mocked(apiClient.request)
      .mockResolvedValueOnce(allActiveCards)
      .mockResolvedValueOnce({ items: [], page: 1, pageSize: 10, totalPages: 0, totalCount: 0 });

    const { result } = renderHook(() => useDashboard(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data?.totalCards).toBe(2);
    expect(result.current.data?.totalAvailableCredit).toBe(3000);
  });

  it('should handle API errors gracefully', async () => {
    vi.mocked(apiClient.request)
      .mockRejectedValueOnce(new Error('Network error'))
      .mockRejectedValueOnce(new Error('Network error'));

    const { result } = renderHook(() => useDashboard(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toEqual({
      totalCards: 0,
      totalAvailableCredit: 0,
      recentTransactionsCount: 0,
      lastPayment: undefined,
    });
  });

  it('should handle string status values', async () => {
    const stringStatusCards: CreditCard[] = [
      { ...mockCards[0], status: 'active' as any },
      { ...mockCards[0], id: '2', status: 'blocked' as any },
    ];

    vi.mocked(apiClient.request)
      .mockResolvedValueOnce(stringStatusCards)
      .mockResolvedValueOnce({ items: [], page: 1, pageSize: 10, totalPages: 0, totalCount: 0 });

    const { result } = renderHook(() => useDashboard(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data?.totalCards).toBe(1);
  });
});

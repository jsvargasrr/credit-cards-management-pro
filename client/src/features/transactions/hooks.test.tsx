import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useTransactions, useRecentTransactions } from './hooks';
import { apiClient } from '@/lib/api-client';
import type { Transaction, PaginatedResponse } from '@shared/schema';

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

const mockPaginatedResponse: PaginatedResponse<Transaction> = {
  data: [mockTransaction],
  page: 1,
  pageSize: 20,
  totalPages: 1,
  totalCount: 1,
};

describe('useTransactions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch transactions with default params', async () => {
    vi.mocked(apiClient.request).mockResolvedValue(mockPaginatedResponse);

    const { result } = renderHook(() => useTransactions(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toEqual(mockPaginatedResponse);
    expect(apiClient.request).toHaveBeenCalledWith('/transactions');
  });

  it('should fetch transactions with filters', async () => {
    vi.mocked(apiClient.request).mockResolvedValue(mockPaginatedResponse);

    const filters = {
      page: 2,
      pageSize: 10,
      status: 'Approved' as const,
      cardId: 'card-1',
      dateFrom: '2024-01-01',
      dateTo: '2024-12-31',
    };

    const { result } = renderHook(() => useTransactions(filters), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(apiClient.request).toHaveBeenCalledWith(
      '/transactions?page=2&pageSize=10&status=Approved&cardId=card-1&from=2024-01-01&to=2024-12-31'
    );
  });

  it('should handle error when fetching transactions fails', async () => {
    vi.mocked(apiClient.request).mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useTransactions(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error?.message).toBe('Network error');
  });
});

describe('useRecentTransactions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch recent transactions with default limit', async () => {
    vi.mocked(apiClient.request).mockResolvedValue(mockPaginatedResponse);

    const { result } = renderHook(() => useRecentTransactions(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(apiClient.request).toHaveBeenCalledWith('/transactions?pageSize=5&page=1');
  });

  it('should fetch recent transactions with custom limit', async () => {
    vi.mocked(apiClient.request).mockResolvedValue(mockPaginatedResponse);

    const { result } = renderHook(() => useRecentTransactions(10), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(apiClient.request).toHaveBeenCalledWith('/transactions?pageSize=10&page=1');
  });
});

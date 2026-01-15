import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useCards, useCard, useCreateCard, useUpdateCard, useDeleteCard, useToggleCardStatus } from './hooks';
import { apiClient } from '@/lib/api-client';
import type { CreditCard } from '@shared/schema';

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

const mockCard: CreditCard = {
  id: '1',
  userId: 'user-1',
  alias: 'My Card',
  brand: 'Visa',
  last4: '1234',
  tokenSimulado: 'token-123',
  creditLimit: 5000,
  availableCredit: 3000,
  expMonth: 12,
  expYear: 2025,
  status: 'Active',
  createdAt: '2024-01-01T00:00:00Z',
};

describe('useCards', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch cards successfully', async () => {
    vi.mocked(apiClient.request).mockResolvedValue([mockCard]);

    const { result } = renderHook(() => useCards(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toEqual([mockCard]);
    expect(apiClient.request).toHaveBeenCalledWith('/cards');
  });

  it('should handle error when fetching cards fails', async () => {
    vi.mocked(apiClient.request).mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useCards(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error?.message).toBe('Network error');
  });
});

describe('useCreateCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should create card successfully', async () => {
    vi.mocked(apiClient.request).mockResolvedValue(mockCard);

    const { result } = renderHook(() => useCreateCard(), {
      wrapper: createWrapper(),
    });

    const newCard = {
      alias: 'My Card',
      brand: 'Visa' as const,
      last4: '1234',
      creditLimit: 5000,
      expMonth: 12,
      expYear: 2025,
    };

    result.current.mutate(newCard);

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(apiClient.request).toHaveBeenCalledWith('/cards', {
      method: 'POST',
      body: newCard,
    });
  });
});

describe('useUpdateCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should update card successfully', async () => {
    vi.mocked(apiClient.request).mockResolvedValue({ ...mockCard, alias: 'Updated Card' });

    const { result } = renderHook(() => useUpdateCard(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({ id: '1', data: { alias: 'Updated Card' } });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(apiClient.request).toHaveBeenCalledWith('/cards/1', {
      method: 'PUT',
      body: { alias: 'Updated Card' },
    });
  });
});

describe('useDeleteCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should delete card successfully', async () => {
    vi.mocked(apiClient.request).mockResolvedValue({});

    const { result } = renderHook(() => useDeleteCard(), {
      wrapper: createWrapper(),
    });

    result.current.mutate('1');

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(apiClient.request).toHaveBeenCalledWith('/cards/1', {
      method: 'DELETE',
    });
  });
});

describe('useCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch single card by id', async () => {
    vi.mocked(apiClient.request).mockResolvedValue(mockCard);

    const { result } = renderHook(() => useCard('1'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toEqual(mockCard);
    expect(apiClient.request).toHaveBeenCalledWith('/cards/1');
  });

  it('should not fetch when id is empty', async () => {
    const { result } = renderHook(() => useCard(''), {
      wrapper: createWrapper(),
    });

    expect(result.current.isFetching).toBe(false);
    expect(apiClient.request).not.toHaveBeenCalled();
  });

  it('should handle error when card not found', async () => {
    vi.mocked(apiClient.request).mockRejectedValue(new Error('Card not found'));

    const { result } = renderHook(() => useCard('invalid-id'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error?.message).toBe('Card not found');
  });
});

describe('useToggleCardStatus', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should block card successfully (status 2)', async () => {
    vi.mocked(apiClient.request).mockResolvedValue({ ...mockCard, status: 2 });

    const { result } = renderHook(() => useToggleCardStatus(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({ id: '1', alias: 'My Card', status: 2 });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(apiClient.request).toHaveBeenCalledWith('/cards/1', {
      method: 'PUT',
      body: { alias: 'My Card', status: 2 },
    });
  });

  it('should unblock card successfully (status 1)', async () => {
    vi.mocked(apiClient.request).mockResolvedValue({ ...mockCard, status: 1 });

    const { result } = renderHook(() => useToggleCardStatus(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({ id: '1', alias: 'My Card', status: 1 });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(apiClient.request).toHaveBeenCalledWith('/cards/1', {
      method: 'PUT',
      body: { alias: 'My Card', status: 1 },
    });
  });

  it('should handle toggle failure', async () => {
    vi.mocked(apiClient.request).mockRejectedValue(new Error('Cannot toggle status'));

    const { result } = renderHook(() => useToggleCardStatus(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({ id: '1', alias: 'My Card', status: 2 });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error?.message).toBe('Cannot toggle status');
  });
});

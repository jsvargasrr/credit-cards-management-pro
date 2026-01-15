import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { AuthProvider, useAuth } from './context';
import { apiClient } from '@/lib/api-client';

vi.mock('@/lib/api-client', () => ({
  apiClient: {
    isAuthenticated: vi.fn(),
    getStoredUser: vi.fn(),
    login: vi.fn(),
    logout: vi.fn(),
  },
}));

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <AuthProvider>{children}</AuthProvider>
);

describe('AuthContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('useAuth hook', () => {
    it('should return initial state when not authenticated', async () => {
      vi.mocked(apiClient.getStoredUser).mockReturnValue(null);
      vi.mocked(apiClient.isAuthenticated).mockReturnValue(false);

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.user).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
    });

    it('should restore user from storage when authenticated', async () => {
      const storedUser = { id: '1', username: 'test', fullName: 'Test User' };
      vi.mocked(apiClient.getStoredUser).mockReturnValue(storedUser);
      vi.mocked(apiClient.isAuthenticated).mockReturnValue(true);

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.user).toEqual(storedUser);
      expect(result.current.isAuthenticated).toBe(true);
    });

    it('should login successfully', async () => {
      const user = { id: '1', username: 'test', fullName: 'Test User' };
      vi.mocked(apiClient.getStoredUser).mockReturnValue(null);
      vi.mocked(apiClient.isAuthenticated).mockReturnValue(false);
      vi.mocked(apiClient.login).mockResolvedValue({
        accessToken: 'token',
        expiresAt: '2024-12-31',
        user,
      });

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      await act(async () => {
        await result.current.login('test', 'password');
      });

      expect(apiClient.login).toHaveBeenCalledWith('test', 'password');
      expect(result.current.user).toEqual(user);
    });

    it('should handle login failure', async () => {
      vi.mocked(apiClient.getStoredUser).mockReturnValue(null);
      vi.mocked(apiClient.isAuthenticated).mockReturnValue(false);
      vi.mocked(apiClient.login).mockRejectedValue(new Error('Invalid credentials'));

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      await expect(result.current.login('test', 'wrong')).rejects.toThrow('Invalid credentials');
    });

    it('should logout successfully', async () => {
      const storedUser = { id: '1', username: 'test', fullName: 'Test User' };
      vi.mocked(apiClient.getStoredUser).mockReturnValue(storedUser);
      vi.mocked(apiClient.isAuthenticated).mockReturnValue(true);

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      act(() => {
        result.current.logout();
      });

      expect(apiClient.logout).toHaveBeenCalled();
      expect(result.current.user).toBeNull();
    });
  });
});

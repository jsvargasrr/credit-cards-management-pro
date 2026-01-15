import { describe, it, expect, vi, beforeEach } from 'vitest';
import { apiClient } from './api-client';

describe('ApiClient', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  describe('isAuthenticated', () => {
    it('should return false when no token exists', () => {
      vi.mocked(localStorage.getItem).mockReturnValue(null);
      expect(apiClient.isAuthenticated()).toBe(false);
    });

    it('should return true when token exists', () => {
      vi.mocked(localStorage.getItem).mockReturnValue('test-token');
      expect(apiClient.isAuthenticated()).toBe(true);
    });
  });

  describe('getStoredUser', () => {
    it('should return null when no user stored', () => {
      vi.mocked(localStorage.getItem).mockReturnValue(null);
      expect(apiClient.getStoredUser()).toBeNull();
    });

    it('should return parsed user when stored', () => {
      const user = { id: '1', username: 'test', fullName: 'Test User' };
      vi.mocked(localStorage.getItem).mockReturnValue(JSON.stringify(user));
      expect(apiClient.getStoredUser()).toEqual(user);
    });
  });

  describe('setStoredUser', () => {
    it('should store user in localStorage', () => {
      const user = { id: '1', username: 'test', fullName: 'Test User' };
      apiClient.setStoredUser(user);
      expect(localStorage.setItem).toHaveBeenCalledWith('user', JSON.stringify(user));
    });
  });

  describe('request', () => {
    it('should include authorization header when token exists', async () => {
      vi.mocked(localStorage.getItem).mockReturnValue('test-token');
      
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ data: 'test' }),
      });

      await apiClient.request('/test');

      expect(fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: 'Bearer test-token',
          }),
        })
      );
    });

    it('should handle 401 response by clearing auth and redirecting', async () => {
      vi.mocked(localStorage.getItem).mockReturnValue('test-token');
      
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 401,
        json: () => Promise.resolve({ message: 'Unauthorized' }),
      });

      await expect(apiClient.request('/test')).rejects.toThrow('Sesión expirada');
      expect(localStorage.removeItem).toHaveBeenCalledWith('auth_token');
    });

    it('should handle 204 No Content response', async () => {
      vi.mocked(localStorage.getItem).mockReturnValue('test-token');
      
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 204,
      });

      const result = await apiClient.request('/test');
      expect(result).toEqual({});
    });

    it('should throw error with message from API response', async () => {
      vi.mocked(localStorage.getItem).mockReturnValue('test-token');
      
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        json: () => Promise.resolve({ message: 'Invalid data', title: 'Validation Error' }),
      });

      await expect(apiClient.request('/test')).rejects.toThrow('Invalid data');
    });

    it('should handle POST requests with body', async () => {
      vi.mocked(localStorage.getItem).mockReturnValue('test-token');
      
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ success: true }),
      });

      await apiClient.request('/test', { method: 'POST', body: { data: 'value' } });

      expect(fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ data: 'value' }),
        })
      );
    });
  });

  describe('login', () => {
    it('should store tokens and user on successful login', async () => {
      const loginResponse = {
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
        expiresAt: '2024-12-31T23:59:59Z',
        user: { id: '1', username: 'test', fullName: 'Test User' },
      };

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve(loginResponse),
      });

      const result = await apiClient.login('test', 'password');

      expect(result).toEqual(loginResponse);
      expect(localStorage.setItem).toHaveBeenCalledWith('auth_token', 'access-token');
      expect(localStorage.setItem).toHaveBeenCalledWith('refresh_token', 'refresh-token');
      expect(localStorage.setItem).toHaveBeenCalledWith('user', JSON.stringify(loginResponse.user));
    });
  });

  describe('logout', () => {
    it('should clear storage and redirect', () => {
      delete (window as any).location;
      (window as any).location = { href: '' };
      
      apiClient.logout();

      expect(localStorage.removeItem).toHaveBeenCalledWith('auth_token');
      expect(localStorage.removeItem).toHaveBeenCalledWith('refresh_token');
      expect(localStorage.removeItem).toHaveBeenCalledWith('user');
      expect(window.location.href).toBe('/login');
    });
  });
});

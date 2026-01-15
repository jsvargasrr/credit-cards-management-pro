const API_BASE_URL = import.meta.env.VITE_API_URL || "/api/v1";

interface RequestOptions {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
}

class ApiClient {
  private getToken(): string | null {
    return localStorage.getItem("auth_token");
  }

  private setToken(token: string): void {
    localStorage.setItem("auth_token", token);
  }

  private removeToken(): void {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  getStoredUser(): { id: string; username: string; fullName: string } | null {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  }

  setStoredUser(user: { id: string; username: string; fullName: string }): void {
    localStorage.setItem("user", JSON.stringify(user));
  }

  async request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    const { method = "GET", body, headers = {} } = options;
    const token = this.getToken();

    const config: RequestInit = {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
        ...headers,
      },
    };

    if (body) {
      config.body = JSON.stringify(body);
    }

    console.log(`[API] ${method} ${API_BASE_URL}${endpoint}`);
    
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

    console.log(`[API] Response status: ${response.status}`);

    if (response.status === 401) {
      if (!endpoint.includes("/auth/")) {
        this.removeToken();
        window.location.href = "/login";
      }
      throw new Error("Sesión expirada");
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: "Error de servidor" }));
      console.error(`[API] Error:`, error);
      throw new Error(error.message || error.title || error.detail || "Error de servidor");
    }

    if (response.status === 204) {
      return {} as T;
    }

    const data = await response.json();
    console.log(`[API] Response data:`, data);
    return data;
  }

  async login(username: string, password: string) {
    const response = await this.request<{
      accessToken: string;
      refreshToken?: string;
      expiresAt: string;
      user: { id: string; username: string; fullName: string };
    }>("/auth/login", {
      method: "POST",
      body: { username, password },
    });

    this.setToken(response.accessToken);
    if (response.refreshToken) {
      localStorage.setItem("refresh_token", response.refreshToken);
    }
    this.setStoredUser(response.user);
    return response;
  }

  async refreshToken(): Promise<boolean> {
    const refreshToken = localStorage.getItem("refresh_token");
    if (!refreshToken) return false;

    try {
      const response = await this.request<{
        accessToken: string;
        refreshToken?: string;
        expiresAt: string;
      }>("/auth/refresh", {
        method: "POST",
        body: { refreshToken },
      });

      this.setToken(response.accessToken);
      if (response.refreshToken) {
        localStorage.setItem("refresh_token", response.refreshToken);
      }
      return true;
    } catch {
      return false;
    }
  }

  logout(): void {
    this.removeToken();
    window.location.href = "/login";
  }
}

export const apiClient = new ApiClient();

import axios, { type AxiosInstance } from "axios";

const ACCESS_TOKEN_KEY = "craftbridge.access";
const REFRESH_TOKEN_KEY = "craftbridge.refresh";

export const apiClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  timeout: 15_000,
  headers: { Accept: "application/json" },
});

apiClient.interceptors.request.use((config) => {
  const accessToken = sessionStorage.getItem(ACCESS_TOKEN_KEY);
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error) || !error.config || error.response?.status !== 401) {
      return Promise.reject(error);
    }

    const originalRequest = error.config;
    const refreshToken = sessionStorage.getItem(REFRESH_TOKEN_KEY);
    const requestUrl = originalRequest.url || "";
    if (!refreshToken || originalRequest.headers?.["x-token-retried"] || /\/accounts\/(login|refresh)\//.test(requestUrl)) {
      return Promise.reject(error);
    }

    originalRequest.headers["x-token-retried"] = "true";
    try {
      const baseURL = apiClient.defaults.baseURL || "/api";
      const { data } = await axios.post<{ access: string; refresh?: string }>(
        `${baseURL.replace(/\/$/, "")}/accounts/refresh/`,
        { refresh: refreshToken },
        { timeout: apiClient.defaults.timeout },
      );
      sessionStorage.setItem(ACCESS_TOKEN_KEY, data.access);
      if (data.refresh) sessionStorage.setItem(REFRESH_TOKEN_KEY, data.refresh);
      originalRequest.headers.Authorization = `Bearer ${data.access}`;
      return apiClient(originalRequest);
    } catch (refreshError) {
      sessionStorage.removeItem(ACCESS_TOKEN_KEY);
      sessionStorage.removeItem(REFRESH_TOKEN_KEY);
      return Promise.reject(refreshError);
    }
  },
);

export const authTokenStorage = {
  save(access: string, refresh: string) {
    sessionStorage.setItem(ACCESS_TOKEN_KEY, access);
    sessionStorage.setItem(REFRESH_TOKEN_KEY, refresh);
  },
  clear() {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    sessionStorage.removeItem(REFRESH_TOKEN_KEY);
  },
  getRefresh() {
    return sessionStorage.getItem(REFRESH_TOKEN_KEY);
  },
  hasAccess() {
    return Boolean(sessionStorage.getItem(ACCESS_TOKEN_KEY));
  },
};

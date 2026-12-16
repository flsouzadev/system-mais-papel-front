import type { ApiAuthResponse, ApiMe } from "./types";

/**
 * Cliente HTTP da nova API Spring Boot.
 * - Access token fica apenas em memória (não em localStorage).
 * - Refresh token fica em cookie httpOnly; o navegador o envia com credentials: "include".
 * - Em 401, tenta um único refresh (single-flight) e repete a requisição.
 */
export const API_BASE = (
  import.meta.env.VITE_API_URL ?? "http://localhost:8081/api/v1"
).replace(/\/$/, "");

let accessToken: string | null = null;
let unauthorizedHandler: (() => void) | null = null;
let refreshPromise: Promise<string | null> | null = null;

export function getAccessToken(): string | null {
  return accessToken;
}

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function clearAccessToken(): void {
  accessToken = null;
}

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

export function notifyUnauthorized(): void {
  unauthorizedHandler?.();
}

export class ApiError extends Error {
  status: number;
  title?: string;
  detail?: string;
  errors?: Record<string, string>;

  constructor(
    status: number,
    message: string,
    opts?: { title?: string; detail?: string; errors?: Record<string, string> }
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.title = opts?.title;
    this.detail = opts?.detail;
    this.errors = opts?.errors;
  }
}

async function parseError(response: Response): Promise<ApiError> {
  let body: any = null;
  try {
    body = await response.json();
  } catch {
    // resposta sem JSON
  }

  const detail: string | undefined = body?.detail ?? body?.message;
  const title: string | undefined = body?.title;
  const errors: Record<string, string> | undefined = body?.errors;

  let message = detail || title || `Erro ${response.status}`;
  if (errors && typeof errors === "object") {
    const values = Object.values(errors).filter(Boolean);
    if (values.length) {
      message = `${detail ?? title ?? "Dados inválidos"}: ${values.join(" ")}`;
    }
  }

  return new ApiError(response.status, message, { title, detail, errors });
}

async function rawFetch(path: string, init: RequestInit = {}, withAuth = true): Promise<Response> {
  const headers = new Headers(init.headers ?? {});
  if (withAuth && accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  return fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
    credentials: "include",
  });
}

export async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const response = await fetch(`${API_BASE}/auth/refresh`, {
        method: "POST",
        credentials: "include",
        headers: { "X-Requested-With": "XMLHttpRequest" },
      });

      if (!response.ok) {
        clearAccessToken();
        return null;
      }

      const data = (await response.json()) as ApiAuthResponse;
      const token = data.token ?? null;
      setAccessToken(token);
      return token;
    } catch {
      clearAccessToken();
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
  retry = true
): Promise<T> {
  let response = await rawFetch(path, init);

  if (response.status === 401 && retry) {
    const token = await refreshAccessToken();
    if (token) {
      response = await rawFetch(path, init);
    }
  }

  if (response.status === 401) {
    clearAccessToken();
    notifyUnauthorized();
  }

  if (!response.ok) {
    throw await parseError(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export async function apiDownload(
  path: string
): Promise<{ blob: Blob; filename: string | null }> {
  let response = await rawFetch(path, { method: "GET" });

  if (response.status === 401) {
    const token = await refreshAccessToken();
    if (token) {
      response = await rawFetch(path, { method: "GET" });
    }
  }

  if (response.status === 401) {
    clearAccessToken();
    notifyUnauthorized();
  }

  if (!response.ok) {
    throw await parseError(response);
  }

  const disposition = response.headers.get("Content-Disposition") ?? "";
  const match = /filename="?([^"]+)"?/i.exec(disposition);

  return {
    blob: await response.blob(),
    filename: match ? match[1] : null,
  };
}

export async function loginRequest(email: string, password: string): Promise<ApiAuthResponse> {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!response.ok) throw await parseError(response);
  return (await response.json()) as ApiAuthResponse;
}

export async function registerRequest(email: string, password: string): Promise<ApiAuthResponse> {
  const response = await fetch(`${API_BASE}/auth/register`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!response.ok) throw await parseError(response);
  return (await response.json()) as ApiAuthResponse;
}

export async function logoutRequest(): Promise<void> {
  const headers: Record<string, string> = { "X-Requested-With": "XMLHttpRequest" };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }
  await fetch(`${API_BASE}/auth/logout`, {
    method: "POST",
    credentials: "include",
    headers,
  });
}

export async function meRequest(): Promise<ApiMe> {
  return apiFetch<ApiMe>("/auth/me");
}

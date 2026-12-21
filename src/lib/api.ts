import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

let cachedToken: string | null = null;
let cachedAt = 0;
const TOKEN_CACHE_MS = 60_000;

export function clearApiTokenCache() {
  cachedToken = null;
  cachedAt = 0;
}

async function getToken(forceFresh = false): Promise<string | null> {
  if (!forceFresh && cachedToken && Date.now() - cachedAt < TOKEN_CACHE_MS) {
    return cachedToken;
  }
  try {
    const { data } = await authClient.token();
    cachedToken = data?.token ?? null;
    cachedAt = Date.now();
    return cachedToken;
  } catch {
    clearApiTokenCache();
    return null;
  }
}

interface ApiOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  /** Skip the Authorization header (public endpoints). */
  public?: boolean;
}

async function request<T>(
  path: string,
  options: ApiOptions,
  retried: boolean,
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }
  if (!options.public) {
    const token = await getToken(retried);
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    body:
      options.body === undefined ? undefined : JSON.stringify(options.body),
  });

  // On 401, fetch a fresh token once and retry (PROJECT_CONTEXT rule).
  if (res.status === 401 && !options.public && !retried) {
    clearApiTokenCache();
    return request<T>(path, options, true);
  }

  const payload = (await res.json().catch(() => null)) as {
    success?: boolean;
    data?: T;
    message?: string;
  } | null;

  if (!res.ok) {
    throw new ApiError(
      res.status,
      payload?.message ?? `Request failed (${res.status})`,
    );
  }
  return (
    payload && Object.prototype.hasOwnProperty.call(payload, "data")
      ? payload.data
      : payload
  ) as T;
}

export const api = {
  get: <T>(path: string, options?: ApiOptions) =>
    request<T>(path, { ...options, method: "GET" }, false),
  post: <T>(path: string, body?: unknown, options?: ApiOptions) =>
    request<T>(path, { ...options, method: "POST", body }, false),
  patch: <T>(path: string, body?: unknown, options?: ApiOptions) =>
    request<T>(path, { ...options, method: "PATCH", body }, false),
  delete: <T>(path: string, options?: ApiOptions) =>
    request<T>(path, { ...options, method: "DELETE" }, false),
};

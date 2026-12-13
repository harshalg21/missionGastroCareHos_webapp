/// <reference types="vite/client" />

export interface ApiErrorPayload {
  code: string;
  message: string;
  details?: Array<{ path: string; message: string }>;
}

export interface ApiEnvelope<T> {
  success: boolean;
  data?: T;
  error?: ApiErrorPayload;
  message?: string;
  timestamp: string;
}

export class ApiClientError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: Array<{ path: string; message: string }>
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
}

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '') ?? '';
const DEFAULT_REQUEST_TIMEOUT_MS = 20000;

/**
 * Typed HTTP client for Mission Gastrocare `/api/v1` endpoints.
 * Locally uses Vite's `/api` -> `http://localhost:5000` proxy; in production uses `VITE_API_BASE_URL`.
 */
export async function apiRequest<T>(
  path: string,
  options: RequestInit & { timeoutMs?: number } = {}
): Promise<T> {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${API_BASE}/api/v1${normalizedPath}`;
  const { timeoutMs = DEFAULT_REQUEST_TIMEOUT_MS, signal: externalSignal, ...fetchOptions } = options;

  const headers = new Headers(fetchOptions.headers);
  if (fetchOptions.body && !(fetchOptions.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const controller = new AbortController();
  let timedOut = false;
  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetch(url, {
      ...fetchOptions,
      headers,
      signal: controller.signal,
      credentials: 'include'
    });

    let payload: ApiEnvelope<T> | null = null;
    try {
      payload = (await response.json()) as ApiEnvelope<T>;
    } catch (parseErr) {
      if (parseErr instanceof DOMException && parseErr.name === 'AbortError') {
        throw parseErr;
      }
      payload = null;
    }

    if (!response.ok || !payload?.success || !('data' in payload)) {
      throw new ApiClientError(
        response.status,
        payload?.error?.code ?? 'API_ERROR',
        payload?.error?.message ?? `Request failed with status ${response.status}`,
        payload?.error?.details
      );
    }

    return payload.data as T;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      if (externalSignal?.aborted && !timedOut) {
        throw err;
      }
      throw new ApiClientError(408, 'REQUEST_TIMEOUT', 'Request timed out. Please try again.');
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }
}

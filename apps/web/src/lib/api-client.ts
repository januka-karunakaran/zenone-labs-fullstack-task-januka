export interface ApiFieldError {
  field: string;
  message: string;
}

export class ApiClientError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly requestId?: string;
  readonly fieldErrors?: ApiFieldError[];

  constructor(params: {
    statusCode: number;
    code: string;
    message: string;
    requestId?: string;
    fieldErrors?: ApiFieldError[];
  }) {
    super(params.message);
    this.name = 'ApiClientError';
    this.statusCode = params.statusCode;
    this.code = params.code;
    this.requestId = params.requestId;
    this.fieldErrors = params.fieldErrors;
  }
}

let cachedCsrfToken: string | null = null;

export function clearCachedCsrfToken(): void {
  cachedCsrfToken = null;
}

export async function getCsrfToken(): Promise<string> {
  if (cachedCsrfToken) {
    return cachedCsrfToken;
  }
  const res = await fetch('/api/auth/csrf', {
    method: 'GET',
    credentials: 'include',
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new ApiClientError({
      statusCode: res.status,
      code: 'CSRF_FETCH_FAILED',
      message: 'Failed to obtain CSRF token',
    });
  }
  const data = (await res.json()) as { csrfToken: string };
  cachedCsrfToken = data.csrfToken;
  return cachedCsrfToken;
}

export async function apiRequest<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: unknown;
    requiresCsrf?: boolean;
  } = {},
): Promise<T> {
  const method = options.method ?? 'GET';
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (options.requiresCsrf) {
    headers['X-CSRF-Token'] = await getCsrfToken();
  }

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    credentials: 'include',
    cache: 'no-store',
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  if (!res.ok) {
    if (res.status === 403 && options.requiresCsrf) {
      clearCachedCsrfToken();
    }
    let errBody: Record<string, unknown> = {};
    try {
      errBody = (await res.json()) as Record<string, unknown>;
    } catch {
      // ignore non-JSON error
    }
    throw new ApiClientError({
      statusCode: res.status,
      code: typeof errBody.code === 'string' ? errBody.code : `HTTP_${res.status}`,
      message:
        typeof errBody.message === 'string'
          ? errBody.message
          : 'Request failed',
      requestId:
        typeof errBody.requestId === 'string' ? errBody.requestId : undefined,
      fieldErrors: Array.isArray(errBody.fieldErrors)
        ? (errBody.fieldErrors as ApiFieldError[])
        : undefined,
    });
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}

import { getAdminAuthHeaders, removeAdminToken } from '@/lib/auth';

export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost/api';

export class ApiError extends Error {}

export class AdminAuthError extends Error {
  constructor(message = 'Admin sign-in is required.') {
    super(message);
    this.name = 'AdminAuthError';
  }
}

type Query = Record<string, string | number | undefined | null>;

type RequestOptions = {
  method?: string;
  body?: unknown;
  query?: Query;
};

function withQuery(url: string, query?: Query): string {
  if (!query) return url;

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && `${value}` !== '') {
      params.set(key, `${value}`);
    }
  }

  const qs = params.toString();
  return qs ? `${url}?${qs}` : url;
}

async function parse(res: Response): Promise<Record<string, unknown>> {
  return (await res.json().catch(() => ({}))) as Record<string, unknown>;
}

export async function publicFetch<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const res = await fetch(withQuery(`${API_URL}${path}`, opts.query), {
    method: opts.method ?? 'GET',
    headers: {
      Accept: 'application/json',
      ...(opts.body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });

  const json = await parse(res);

  if (!res.ok) {
    throw new ApiError((json['message'] as string | undefined) ?? `HTTP ${res.status}`);
  }

  return json as T;
}

export async function adminFetch<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const authHeaders = await getAdminAuthHeaders();

  if (!authHeaders) {
    throw new AdminAuthError();
  }

  const res = await fetch(withQuery(`${API_URL}/admin${path}`, opts.query), {
    method: opts.method ?? 'GET',
    headers: {
      ...authHeaders,
      ...(opts.body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });

  if (res.status === 401 || res.status === 403) {
    await removeAdminToken();
    throw new AdminAuthError('The admin session has expired. Please sign in again.');
  }

  const json = await parse(res);

  if (!res.ok) {
    throw new ApiError((json['message'] as string | undefined) ?? `HTTP ${res.status}`);
  }

  return json as T;
}

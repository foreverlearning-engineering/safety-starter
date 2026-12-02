// Calls the Safety API from your server. The key stays here: never in the page, a URL or a log.
import { randomUUID } from 'node:crypto';

export class ApiError extends Error {
  status: number; code: string; requestId?: string;
  constructor(status: number, code: string, message: string, requestId?: string) { super(message); this.status = status; this.code = code; this.requestId = requestId; }
}
export interface Call { userId: string; idempotencyKey?: string }
export const isConfigured = () => Boolean(process.env.FOREVERLEARNING_API_KEY && process.env.FOREVERLEARNING_BASE_URL);
export const newKey = () => randomUUID();

export async function api<T>(method: 'GET' | 'POST' | 'PATCH', path: string, call: Call, body?: unknown, fetchImpl: typeof fetch = fetch): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json', Authorization: 'Bearer ' + process.env.FOREVERLEARNING_API_KEY,
    'X-User-Id': call.userId, 'FL-API-Version': '2026-12-01' };
  if (process.env.FOREVERLEARNING_ASSIGNMENT_ID) headers['X-Assignment-Id'] = process.env.FOREVERLEARNING_ASSIGNMENT_ID;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (method !== 'GET') headers['Idempotency-Key'] = call.idempotencyKey ?? newKey();
  const response = await fetchImpl(process.env.FOREVERLEARNING_BASE_URL + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), redirect: 'error' });
  const data = await response.json().catch(() => null);
  if (!response.ok || data?.error === true) throw new ApiError(response.status, data?.code ?? 'UNKNOWN', data?.message ?? 'The request failed.', data?.request_id);
  return data as T;
}

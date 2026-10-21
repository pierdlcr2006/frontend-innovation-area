import { vi } from 'vitest';

export type FetchCall = { url: string; method: string; headers: Record<string, string>; body: unknown };

// Simula fetch con una respuesta {success,data}; devuelve las llamadas capturadas.
export function stubFetch(data: unknown, status = 200): FetchCall[] {
  const calls: FetchCall[] = [];
  vi.stubGlobal('fetch', vi.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
    calls.push({
      url: String(url),
      method: init?.method ?? 'GET',
      headers: (init?.headers ?? {}) as Record<string, string>,
      body: init?.body,
    });
    return new Response(status === 204 ? null : JSON.stringify({ success: true, data }), { status });
  }));
  return calls;
}

// Respuesta de error del backend {code,message}.
export function stubFetchError(status: number, code: string, message: string): FetchCall[] {
  const calls: FetchCall[] = [];
  vi.stubGlobal('fetch', vi.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
    calls.push({ url: String(url), method: init?.method ?? 'GET', headers: (init?.headers ?? {}) as Record<string, string>, body: init?.body });
    return new Response(JSON.stringify({ status, code, message }), { status });
  }));
  return calls;
}

export const path = (call: FetchCall): string => call.url.replace(/^.*?\/api/, '');

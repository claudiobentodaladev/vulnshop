import { useCallback, useEffect, useState } from 'react';
export async function api<T = any>(url: string, method = 'GET', body?: unknown): Promise<T> {
  const form = body instanceof FormData;
  const r = await fetch('/api' + url, { method, headers: body && !form ? { 'Content-Type': 'application/json' } : undefined,
    body: form ? body : body ? JSON.stringify(body) : undefined });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error);
  return data;
}
export function useData<T = any>(url: string) {
  const [data, setData] = useState<T>();
  const load = useCallback(() => { api<T>(url).then(setData).catch(e => alert(e.message)); }, [url]);
  useEffect(load, [load]);
  return [data, load] as const;
}
export const values = (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); return Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>; };

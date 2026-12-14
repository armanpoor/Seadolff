import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { ConnectionMode } from '../types/lms';

const viteSupabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
const viteSupabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';

let browserSupabaseClient: SupabaseClient | null = null;

export function hasViteSupabaseEnv(): boolean {
  return Boolean(viteSupabaseUrl && viteSupabaseAnonKey);
}

export function getBrowserSupabaseClient(): SupabaseClient | null {
  if (!hasViteSupabaseEnv()) return null;
  if (!browserSupabaseClient) {
    browserSupabaseClient = createClient(viteSupabaseUrl, viteSupabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }
  return browserSupabaseClient;
}

export async function detectConnectionMode(): Promise<ConnectionMode> {
  // Priority 1: Check if Express server-side proxy has SUPABASE_URL & SUPABASE_ANON_KEY configured
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 2500);
    const res = await fetch('/api/config', {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    window.clearTimeout(timer);
    if (res.ok) {
      const json = (await res.json()) as { supabaseServerConfigured?: boolean };
      if (json.supabaseServerConfigured) {
        return 'supabase_proxy';
      }
    }
  } catch {
    // Server proxy unreachable or static mode — fall through to client env check
  }

  // Priority 2: Direct browser Supabase via VITE_SUPABASE_* env vars
  if (hasViteSupabaseEnv()) {
    return 'supabase_client';
  }

  // Priority 3: Full-featured local preview persistence
  return 'local_preview';
}

export interface ProxyFilter {
  column: string;
  op: 'eq' | 'neq' | 'in' | 'gte' | 'lte';
  value: unknown;
}

export interface ProxyQueryParams {
  table: string;
  action: 'select' | 'insert' | 'update' | 'upsert' | 'delete';
  columns?: string;
  filters?: ProxyFilter[];
  orderBy?: { column: string; ascending?: boolean };
  limit?: number;
  payload?: Record<string, unknown> | Array<Record<string, unknown>>;
  onConflict?: string;
}

export async function runServerSupabaseQuery<T = Record<string, unknown>>(
  params: ProxyQueryParams
): Promise<T[]> {
  const res = await fetch('/api/supabase/query', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const json = (await res.json()) as { data?: T[]; error?: string };
  if (!res.ok || json.error) {
    throw new Error(json.error || 'خطا در ارتباط با سرویس Supabase سرور');
  }
  return json.data ?? [];
}

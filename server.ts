import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

const ALLOWED_TABLES = new Set([
  'users',
  'sessions',
  'module_progress',
  'session_files',
  'file_views',
  'session_time_logs',
  'quiz_questions',
  'quiz_attempts',
  'assignments',
  'assignment_submissions',
  'bottlenecks',
  'discussions',
  'announcements',
  'attendance',
  'app_settings',
]);

const SAFE_COLUMN_REGEX = /^[a-zA-Z_][a-zA-Z0-9_]*$/;

function getServerSupabaseClient(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_ANON_KEY?.trim();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

interface QueryFilter {
  column: string;
  op: 'eq' | 'neq' | 'in' | 'gte' | 'lte';
  value: unknown;
}

interface ProxyQueryRequest {
  table: string;
  action: 'select' | 'insert' | 'update' | 'upsert' | 'delete';
  columns?: string;
  filters?: QueryFilter[];
  orderBy?: { column: string; ascending?: boolean };
  limit?: number;
  payload?: Record<string, unknown> | Array<Record<string, unknown>>;
  onConflict?: string;
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Report whether server-side Supabase secrets are configured without exposing credentials
  app.get('/api/config', (_req, res) => {
    const supabaseServerConfigured = Boolean(
      process.env.SUPABASE_URL?.trim() && process.env.SUPABASE_ANON_KEY?.trim()
    );
    res.json({
      supabaseServerConfigured,
      environment: process.env.NODE_ENV || 'development',
    });
  });

  // Allowlisted, parameterized server-side proxy for Supabase queries
  app.post('/api/supabase/query', async (req, res) => {
    const client = getServerSupabaseClient();
    if (!client) {
      res.status(503).json({
        error: 'پیکربندی Supabase روی سرور انجام نشده است.',
        code: 'SUPABASE_NOT_CONFIGURED',
      });
      return;
    }

    try {
      const body = req.body as ProxyQueryRequest;
      if (!body || typeof body.table !== 'string' || !ALLOWED_TABLES.has(body.table)) {
        res.status(400).json({ error: 'جدول درخواستی مجاز نیست.' });
        return;
      }

      const validActions = new Set(['select', 'insert', 'update', 'upsert', 'delete']);
      if (!validActions.has(body.action)) {
        res.status(400).json({ error: 'عملیات درخواستی معتبر نیست.' });
        return;
      }

      const filters = Array.isArray(body.filters) ? body.filters : [];
      for (const f of filters) {
        if (typeof f.column !== 'string' || !SAFE_COLUMN_REGEX.test(f.column)) {
          res.status(400).json({ error: 'نام ستون فیلتر معتبر نیست.' });
          return;
        }
      }

      if (body.orderBy && !SAFE_COLUMN_REGEX.test(body.orderBy.column)) {
        res.status(400).json({ error: 'نام ستون مرتب‌سازی معتبر نیست.' });
        return;
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let query: any;
      const fromTable = client.from(body.table);

      if (body.action === 'select') {
        const rawCols = typeof body.columns === 'string' && body.columns.trim() ? body.columns.trim() : '*';
        const isSafeColumns =
          rawCols === '*' ||
          rawCols.split(',').every((col) => SAFE_COLUMN_REGEX.test(col.trim()));
        if (!isSafeColumns) {
          res.status(400).json({ error: 'فهرست ستون‌های انتخابی معتبر نیست.' });
          return;
        }
        query = fromTable.select(rawCols);
      } else if (body.action === 'insert') {
        if (!body.payload) {
          res.status(400).json({ error: 'داده ورودی برای درج ارسال نشده است.' });
          return;
        }
        query = fromTable.insert(body.payload).select('*');
      } else if (body.action === 'upsert') {
        if (!body.payload) {
          res.status(400).json({ error: 'داده ورودی برای ذخیره ارسال نشده است.' });
          return;
        }
        const options = body.onConflict ? { onConflict: body.onConflict } : undefined;
        query = fromTable.upsert(body.payload, options).select('*');
      } else if (body.action === 'update') {
        if (!body.payload || filters.length === 0) {
          res.status(400).json({ error: 'بروزرسانی نیازمند داده ورودی و شرط فیلتر است.' });
          return;
        }
        query = fromTable.update(body.payload).select('*');
      } else {
        if (filters.length === 0) {
          res.status(400).json({ error: 'حذف رکورد نیازمند شرط فیلتر است.' });
          return;
        }
        query = fromTable.delete().select('*');
      }

      for (const f of filters) {
        if (f.op === 'eq') query = query.eq(f.column, f.value);
        else if (f.op === 'neq') query = query.neq(f.column, f.value);
        else if (f.op === 'in' && Array.isArray(f.value)) query = query.in(f.column, f.value);
        else if (f.op === 'gte') query = query.gte(f.column, f.value);
        else if (f.op === 'lte') query = query.lte(f.column, f.value);
      }

      if (body.orderBy) {
        query = query.order(body.orderBy.column, { ascending: body.orderBy.ascending ?? true });
      }

      if (typeof body.limit === 'number' && body.limit > 0 && body.limit <= 500) {
        query = query.limit(body.limit);
      }

      const { data, error } = await query;
      if (error) {
        res.status(400).json({ error: error.message, details: error.details });
        return;
      }

      res.json({ data: data ?? [] });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'خطای داخلی سرور در ارتباط با پایگاه داده';
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Seadulf Executive LMS running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

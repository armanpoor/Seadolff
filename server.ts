import express from 'express';
import http from 'http';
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
  'action_commitments',
  'session_pulses',
  'live_polls',
  'it_order_canvases',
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
  const httpServer = http.createServer(app);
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
    const hmrDisabled = process.env.DISABLE_HMR === 'true';

    // When HMR is disabled in middleware mode (e.g., AI Studio preview with DISABLE_HMR=true),
    // Vite 8 still injects /@vite/client which attempts a WebSocket connection to port 24678.
    // Serve a clean no-WebSocket client shim that preserves CSS injection and HMR API exports.
    if (hmrDisabled) {
      const noHmrClientJs = `
const sheetsMap = new Map();
const linkSheetsMap = new Map();
if ("document" in globalThis) {
  document.querySelectorAll("style[data-vite-dev-id]").forEach((el) => {
    sheetsMap.set(el.getAttribute("data-vite-dev-id"), el);
  });
  document.querySelectorAll('link[rel="stylesheet"][data-vite-dev-id]').forEach((el) => {
    linkSheetsMap.set(el.getAttribute("data-vite-dev-id"), el);
  });
}
let lastInsertedStyle;
export function updateStyle(id, content) {
  if (linkSheetsMap.has(id)) return;
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement("style");
    style.setAttribute("type", "text/css");
    style.setAttribute("data-vite-dev-id", id);
    style.textContent = content;
    if (!lastInsertedStyle) {
      document.head.appendChild(style);
      setTimeout(() => { lastInsertedStyle = undefined; }, 0);
    } else {
      lastInsertedStyle.insertAdjacentElement("afterend", style);
    }
    lastInsertedStyle = style;
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}
export function removeStyle(id) {
  if (linkSheetsMap.has(id)) {
    document.querySelectorAll(\`link[rel="stylesheet"][data-vite-dev-id="\${CSS.escape(id)}"]\`).forEach((el) => el.remove());
    linkSheetsMap.delete(id);
  }
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptDeps() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url, queryToInject) {
  if (url[0] !== "." && url[0] !== "/") return url;
  const pathname = url.replace(/[?#].*$/, "");
  const { search, hash } = new URL(url, "http://vite.dev");
  return \`\${pathname}?\${queryToInject}\${search ? "&" + search.slice(1) : ""}\${hash || ""}\`;
}
export class ErrorOverlay extends HTMLElement {}
`;
      app.get('/@vite/client', (_req, res) => {
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
        res.send(noHmrClientJs);
      });
    }

    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: !hmrDisabled,
        ws: hmrDisabled ? false : { server: httpServer },
      },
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

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Seadulf Executive LMS running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

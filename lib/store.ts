// Storage: uses Postgres (Neon) when DATABASE_URL is set, otherwise Vercel Blob (private) as a fallback.
import { neon } from "@neondatabase/serverless";
import { put, list, get, del } from "@vercel/blob";

export const TABLES = ["submissions", "signups", "searches", "pageviews", "sponsor_inquiries", "sponsor_weeks", "sponsor_clicks", "errors"] as const;
export type TableName = (typeof TABLES)[number];
export type Row = { id: string; created_at: string; status?: string; [k: string]: unknown };

const dbUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL;
export const backend = dbUrl ? "postgres" : process.env.BLOB_READ_WRITE_TOKEN ? "blob" : "none";
const sql = dbUrl ? neon(dbUrl) : null;

export const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

let schemaReady: Promise<void> | null = null;
export function ensureSchema() {
  if (!sql) return Promise.resolve();
  if (!schemaReady) {
    schemaReady = (async () => {
      const all = [...TABLES, "tools", "stacks", "builtin_features"];
      for (const t of all) {
        await sql.query(`create table if not exists ${t} (id text primary key, created_at timestamptz not null default now(), status text, data jsonb not null default '{}'::jsonb)`);
        await sql.query(`create index if not exists ${t}_created_idx on ${t} (created_at desc)`);
      }
    })().catch((e) => { schemaReady = null; throw e; });
  }
  return schemaReady;
}

export async function insert(table: TableName | "tools" | "stacks" | "builtin_features", data: Record<string, unknown>, status?: string, id?: string): Promise<Row> {
  const row: Row = { id: id || newId(), created_at: new Date().toISOString(), ...(status ? { status } : {}), ...data };
  if (sql) {
    await ensureSchema();
    await sql.query(`insert into ${table} (id, created_at, status, data) values ($1, $2, $3, $4) on conflict (id) do update set status = excluded.status, data = excluded.data`, [row.id, row.created_at, status || null, JSON.stringify(data)]);
  } else if (backend === "blob") {
    await put(`db/${table}/${row.id}.json`, JSON.stringify(row), { access: "private", contentType: "application/json", addRandomSuffix: false, allowOverwrite: true });
  } else {
    console.log(`[store:none] ${table}`, JSON.stringify(row));
  }
  return row;
}

export async function readBlob(pathname: string): Promise<Row | null> {
  const r = await get(pathname, { access: "private", useCache: false });
  if (!r || r.statusCode !== 200) return null;
  return JSON.parse(await new Response(r.stream).text());
}

export async function all(table: TableName, sinceDays?: number, limit = 2000): Promise<Row[]> {
  const since = sinceDays ? new Date(Date.now() - sinceDays * 864e5).toISOString() : "1970-01-01T00:00:00Z";
  if (sql) {
    await ensureSchema();
    const rows = (await sql.query(`select id, created_at, status, data from ${table} where created_at >= $1 order by created_at desc limit ${limit}`, [since])) as { id: string; created_at: string; status: string | null; data: Record<string, unknown> }[];
    return rows.map((r) => ({ ...r.data, id: r.id, created_at: new Date(r.created_at).toISOString(), ...(r.status ? { status: r.status } : {}) }));
  }
  if (backend !== "blob") return [];
  const blobs: { pathname: string; uploadedAt: Date }[] = [];
  let cursor: string | undefined;
  do {
    const res = await list({ prefix: `db/${table}/`, cursor, limit: 1000 });
    blobs.push(...res.blobs);
    cursor = res.hasMore ? res.cursor : undefined;
  } while (cursor && blobs.length < limit);
  const recent = blobs.filter((b) => new Date(b.uploadedAt).toISOString() >= since).sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt)).slice(0, limit);
  const rows = await Promise.all(recent.map((b) => readBlob(b.pathname).catch(() => null)));
  return rows.filter(Boolean) as Row[];
}

export async function getRow(table: TableName, id: string): Promise<Row | null> {
  if (sql) {
    await ensureSchema();
    const rows = (await sql.query(`select id, created_at, status, data from ${table} where id = $1`, [id])) as { id: string; created_at: string; status: string | null; data: Record<string, unknown> }[];
    const r = rows[0];
    return r ? { ...r.data, id: r.id, created_at: new Date(r.created_at).toISOString(), ...(r.status ? { status: r.status } : {}) } : null;
  }
  if (backend !== "blob") return null;
  return readBlob(`db/${table}/${id}.json`).catch(() => null);
}

export async function setStatus(table: TableName, id: string, status: string, extra: Record<string, unknown> = {}) {
  const row = await getRow(table, id);
  if (!row) return null;
  const { id: _i, created_at, status: _s, ...data } = row;
  const merged = { ...data, ...extra };
  if (sql) {
    await sql.query(`update ${table} set status = $2, data = $3 where id = $1`, [id, status, JSON.stringify(merged)]);
  } else {
    await put(`db/${table}/${id}.json`, JSON.stringify({ id, created_at, status, ...merged }), { access: "private", contentType: "application/json", addRandomSuffix: false, allowOverwrite: true });
  }
  return { id, created_at, status, ...merged } as Row;
}

// Pageviews: one row per view in Postgres. With Blob, buffer per instance and flush in batches to save operations.
const pvBuf: Record<string, number> = {};
let pvCount = 0;
let pvFirst = 0;
export async function recordPageview(path: string) {
  if (sql) { await insert("pageviews", { path, n: 1 }); return; }
  pvBuf[path] = (pvBuf[path] || 0) + 1;
  pvCount++;
  if (!pvFirst) pvFirst = Date.now();
  if (pvCount >= 10 || Date.now() - pvFirst > 3 * 60_000) {
    const counts = { ...pvBuf };
    for (const k of Object.keys(pvBuf)) delete pvBuf[k];
    pvCount = 0; pvFirst = 0;
    const n = Object.values(counts).reduce((a, b) => a + b, 0);
    await insert("pageviews", { counts }, undefined, `${newId()}__n${n}`);
  }
}
export function pendingPageviews() { return { ...pvBuf }; }

export function pageviewTotals(rows: Row[]) {
  const byPath: Record<string, number> = {};
  for (const r of rows) {
    if (r.counts) for (const [p, n] of Object.entries(r.counts as Record<string, number>)) byPath[p] = (byPath[p] || 0) + n;
    else if (r.path) byPath[r.path as string] = (byPath[r.path as string] || 0) + ((r.n as number) || 1);
  }
  const total = Object.values(byPath).reduce((a, b) => a + b, 0);
  return { total, byPath };
}

export async function logError(where: string, err: unknown, extra: Record<string, unknown> = {}) {
  try {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[error] ${where}:`, message);
    await insert("errors", { where, message: message.slice(0, 500), ...extra });
  } catch (e) { console.error("logError failed", e); }
}

export async function remove(table: TableName, id: string) {
  if (sql) { await ensureSchema(); await sql.query(`delete from ${table} where id = $1`, [id]); return true; }
  if (backend !== "blob") return false;
  await del(`db/${table}/${id}.json`);
  return true;
}

// Cheap public stats: Postgres count queries, or Blob list() only (no per-row reads) to stay inside Hobby limits.
export async function quickStats(days = 30): Promise<{ views: number; subs: number }> {
  const since = new Date(Date.now() - days * 864e5);
  if (sql) {
    await ensureSchema();
    const v = (await sql.query(`select count(*)::int as n from pageviews where created_at >= $1`, [since.toISOString()])) as { n: number }[];
    const s = (await sql.query(`select count(*)::int as n from signups`)) as { n: number }[];
    return { views: v[0]?.n || 0, subs: s[0]?.n || 0 };
  }
  if (backend !== "blob") return { views: 0, subs: 0 };
  const listAll = async (prefix: string) => { const out: { pathname: string; uploadedAt: Date }[] = []; let cursor: string | undefined; do { const r = await list({ prefix, cursor, limit: 1000 }); out.push(...r.blobs); cursor = r.hasMore ? r.cursor : undefined; } while (cursor); return out; };
  const [pv, su] = await Promise.all([listAll("db/pageviews/"), listAll("db/signups/")]);
  const views = pv.filter((b) => new Date(b.uploadedAt) >= since).reduce((a, b) => a + Number(/__n(\d+)\.json$/.exec(b.pathname)?.[1] || 0), 0);
  return { views, subs: su.length };
}

# First Three

Free tool for small business owners: pick your business type + the apps you already pay for, get a 3-tool AI starter stack and a list of AI features already in your apps.

- Next.js (App Router). Content lives in `data/*.json` (every tool and feature has a `source` URL and `verified` date).
- Storage: Postgres (Neon via Vercel Marketplace) when `DATABASE_URL` is set; otherwise private Vercel Blob (`BLOB_READ_WRITE_TOKEN`).
- Env: `ADMIN_TOKEN`, `RESEND_API_KEY`, `RESEND_SEGMENT_ID`, `NEXT_PUBLIC_SITE_URL` (optional), `DATABASE_URL` or `BLOB_READ_WRITE_TOKEN`.

## Admin API (send `Authorization: Bearer $ADMIN_TOKEN`)
- `GET /api/admin/queue` pending submissions + new sponsor inquiries
- `POST /api/admin/approve` `{id, action:"approve"|"reject", table?:"submissions"|"sponsor_inquiries"}`
- `GET /api/admin/stats?days=30` pageviews, signups, submissions, clicks, errors
- `GET /api/admin/searches` zero-result searches
- `GET|POST /api/admin/sponsors` list / create sponsor week `{name,url,tagline,cta,start,end,price}`
- `GET /api/admin/rows?table=signups` raw rows (export/cleanup)
- `POST /api/admin/delete` `{table,id}` delete spam/test rows
- `POST /api/admin/seed` copy data/*.json into Postgres tables (Postgres only)

`/go/<slug>` redirects to a tool (affiliate link if any) or an active sponsor and logs the click.
Newsletter template: `newsletter/issue-template.html` (Resend Broadcasts).

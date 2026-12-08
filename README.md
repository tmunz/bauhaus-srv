# bauhaus-srv

Backend for [Bauhaus](https://github.com/tmunz/bauhaus): stores which color (red, blue, yellow) people assign to which shape (circle, triangle, square) and returns a ranking.

## API

| Method | Path | Body / Response |
|--------|------|-----------------|
| `POST` | `/api/combinations` | Body `{ "circle": "blue", "triangle": "yellow", "square": "red" }` (each color once). Returns the ranking (`201`), or `400` if invalid. |
| `GET`  | `/api/combinations` | `{ "total": 3, "ranking": [{ "combination": { ... }, "count": 2 }, ...] }`, all 6 combinations sorted by count. |
| `GET`  | `/health` | Status and storage type (`redis` or `memory`). |

## Run locally

```bash
npm install
cp .env.example .env   # optional
npm start              # http://localhost:3000, in-memory storage without Redis
npm test
```

## Deploy (Vercel)

Vercel functions have no persistent disk, so counts are stored in Redis:

1. Import the repo in Vercel (or deploy via the GitHub workflow with `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` secrets).
2. In the Vercel project, **Storage → Marketplace → Upstash for Redis** and connect it; this sets `KV_REST_API_URL` and `KV_REST_API_TOKEN`.
3. Set `ALLOWED_ORIGINS` to the frontend origin, e.g. `https://tmunz.github.io` (comma-separated for several).
4. Check `/health` reports `"storage": "redis"`.

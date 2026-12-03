# Structura AI - Structured Data Extraction & Action Analyzer

> I architected and built the full-stack Next.js application, deterministic Gemini extraction pipeline, and backend API using the **Google Gemini API (`gemini-3.5-flash-lite` with structured JSON outputs)** with **Neon PostgreSQL** and **Prisma 7**.

**Live Demo:** [https://data-extractor-nu.vercel.app/](https://data-extractor-nu.vercel.app/)

**Demo Account:** `test@gmail.com` / `123456789`

## Tech Stack & AI Flow

**Tech Stack:** Next.js 16 (App Router, React 19, TypeScript), Tailwind CSS v4, shadcn/ui, Better Auth, Prisma 7, Zod 4, TanStack Query 5, Google Gemini API (`gemini-3.5-flash-lite`), Neon PostgreSQL.

- **Ingestion:** Pasted invoice, meeting, spec, or custom text is wrapped in `<<<BEGIN_INPUT>>>` / `<<<END_INPUT>>>` delimiters and sent to `gemini-3.5-flash-lite` with `responseMimeType: "application/json"`, the template's JSON Schema, `temperature: 0.1`, and an 8,192-token cap.
- **Validation:** The response is parsed and validated with Zod for the built-in templates, or `z.fromJSONSchema` for custom ones. On failure, the model receives the original input, invalid output, and exact Zod issues for one self-healing repair turn, then the output is validated again.
- **Action analysis:** Every validated result includes prioritized `recommendations` (`HIGH`, `MEDIUM`, `LOW`), a rationale, a suggested owner, and a `confidenceScore` between 0 and 1.
- **Persistence:** Successful runs store structured data, raw input, status, latency, token usage (primary + repair), and recommendations in Neon via Prisma; unrecoverable runs persist a `FAILED` record.
- **Output:** A structured table view, raw JSON view, copy/download JSON, and CSV export with formula-injection protection.

## Local Setup & .env

**Required environment variables** (add these keys to `.env`; never commit the actual secret values):

```env
DATABASE_URL=
DIRECT_URL=
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=
AUTH_SECRET=
GEMINI_API_KEY=
GEMINI_MODEL=
```

- `DATABASE_URL` - pooled Neon connection string used at runtime.
- `DIRECT_URL` - direct Neon connection string used by Prisma CLI, migrations, and the seed script.
- `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` - Better Auth session secret and app base URL.
- `AUTH_SECRET` - legacy alias accepted by Better Auth; `BETTER_AUTH_SECRET` is preferred.
- `GEMINI_API_KEY` - server-only Google AI Studio key.
- `GEMINI_MODEL` - optional override; defaults to `gemini-3.5-flash-lite`.

Never expose any of these through `NEXT_PUBLIC_*`.

**Run locally:**

```bash
npm install
npm run db:push
npm run db:seed
npm run dev
```

`postinstall` runs `prisma generate`, and `prisma.config.ts` uses `DIRECT_URL`. The seed is idempotent and creates the three system templates.

Open [http://localhost:3000](http://localhost:3000), register an account, and open the workspace.

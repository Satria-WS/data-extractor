# Structura AI

Structura AI is a full-stack structured-data extractor and action analyzer. It turns messy invoices, meeting transcripts, technical specifications, or custom documents into strictly validated JSON, a readable table, and prioritized next actions.

Built with Next.js 16 App Router, Google Gemini structured outputs, Zod, TanStack Query, Prisma, Neon PostgreSQL, and better-auth.

## What it does

- **Deterministic extraction**: Gemini is called with `responseMimeType: "application/json"`, a JSON Schema, and `temperature: 0.1`. The response is parsed and validated with Zod; malformed output gets one self-healing repair turn with the exact validation issues.
- **Three built-in templates**: Invoice Parser, Meeting Action Tracker, and Tech Spec Analyzer.
- **Custom templates**: A constrained field builder creates a private JSON Schema for the signed-in user.
- **Action analysis**: Every result includes prioritized recommendations (`HIGH`, `MEDIUM`, `LOW`), rationale, suggested owner, and a confidence score.
- **Audit history**: Every run stores status, latency, token usage, confidence, raw input, structured data, and recommendations.
- **Exports**: Copy or download the validated JSON, or download CSV with formula-injection protection.
- **Observable UI**: Structured table view, raw JSON view, metric badges, loading/error/empty states, and toasts.

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16.4.6 (App Router, Turbopack, Cache Components) |
| UI | React 19, Tailwind CSS 4, shadcn/ui, Radix, lucide-react, sonner |
| AI | `@google/genai` |
| Validation | Zod 4 |
| Client state | TanStack Query 5 |
| Auth | better-auth 1.7 (email/password + Prisma adapter) |
| Database | Neon PostgreSQL + Prisma 7 |
| Runtime DB driver | `@prisma/adapter-pg` |

> The Gemini API currently rejects `gemini-2.5-flash` for new accounts and recommends `gemini-3.5-flash-lite`. The default is therefore `gemini-3.5-flash-lite`, configurable through `GEMINI_MODEL`.

## Architecture

```text
prisma/
  schema.prisma          # Better Auth + extraction models
  seed.ts                # Built-in system templates
src/
  app/                   # Thin routing layer
    (public)/            # Landing page
    (auth)/              # Login/register
    (dashboard)/         # Workspace, history, templates
    api/                 # Route handlers
  features/
    auth/                # Auth schemas, actions, forms
    extractor/           # Gemini pipeline, queries, hooks, UI
    templates/           # Template queries, actions, hooks, UI
  components/
    providers/           # TanStack Query provider
    ui/                  # shadcn primitives
    shared/              # Cross-feature UI
  lib/                   # db, auth, gemini, query keys, utils
  types/                 # ActionResponse contract
  proxy.ts               # Next 16 route guard
```

Rules enforced by the code:

- `src/app` stays thin; no Prisma in pages or client components.
- Server reads live in `features/*/queries`; server writes live in `features/*/actions`.
- Client fetching and mutations use TanStack Query hooks and centralized `queryKeys`.
- Features do not import other features; shared contracts live in `lib`, `components/shared`, or the feature's own types.
- Every server action/API route returns `ActionResponse<T>`.

## Setup

### 1. Install

```bash
npm install
```

`postinstall` runs `prisma generate`.

### 2. Environment

Copy `.env.example` to `.env` and fill in:

```bash
DATABASE_URL="postgresql://...-pooler.../data-extractor?sslmode=require"
DIRECT_URL="postgresql://.../data-extractor?sslmode=require"
BETTER_AUTH_SECRET="a-long-random-secret"
BETTER_AUTH_URL="http://localhost:3000"
GEMINI_API_KEY="..."
GEMINI_MODEL="gemini-3.5-flash-lite"
```

- `DATABASE_URL` is the pooled Neon connection used at runtime.
- `DIRECT_URL` is the direct Neon connection used by Prisma CLI/migrations/seed.
- `AUTH_SECRET` is accepted as a legacy alias, but `BETTER_AUTH_SECRET` is preferred.
- Never expose any of these through `NEXT_PUBLIC_*`.

### 3. Database

```bash
npm run db:push
npm run db:seed
```

The seed is idempotent and creates the three system templates. `prisma.config.ts` uses `DIRECT_URL`.

### 4. Run

```bash
npm run dev
```

Open `http://localhost:3000`, register an account, and open the workspace.

## Useful scripts

```bash
npm run dev          # Next dev server
npm run build        # Production build
npm run lint         # ESLint
npx tsc --noEmit     # Type check
npm run db:generate  # Regenerate Prisma client
npm run db:push      # Sync schema to the database
npm run db:seed      # Seed system templates
npm run db:studio    # Prisma Studio
```

## API

All routes require an authenticated better-auth session.

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/api/records` | Paginated, user-scoped extraction history |
| `GET` | `/api/records/[recordId]` | Single record with raw input |
| `DELETE` | `/api/records/[recordId]` | Delete a user-owned record |
| `GET` | `/api/schemas` | System presets + user custom templates |
| `POST` | `/api/schemas` | Create a custom template |
| `POST` | `/api/v1/extract` | Run an extraction with `rawInput`, `schemaSlug`, optional `title` |

Every endpoint returns:

```ts
type ActionResponse<T = null> = {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, string[]>;
};
```

## Gemini + Zod reliability model

1. Build the request with `responseJsonSchema` and `temperature: 0.1`.
2. Parse the candidates as JSON.
3. Validate with the built-in Zod schema, or `z.fromJSONSchema` for custom templates.
4. On failure, send the original input, invalid output, and exact Zod issues back for one repair turn.
5. Validate again. If it still fails, persist a `FAILED` record with empty structured data and return a controlled error.

Latency and token usage are recorded for both the primary and repair calls.

## TanStack Query behavior

- `queryKeys.records.all` is invalidated after an extraction and after deletes.
- Record deletion is optimistic: cached pages are updated immediately and rolled back if the server rejects the delete.
- History uses `keepPreviousData` for stable pagination.
- Template creation/deletion invalidates `queryKeys.schemas.all`, so the workspace selector refreshes.
- Authenticated data is never cached on the server; API responses are fetched with `cache: "no-store"`.

## Security notes

- Every query/action verifies the better-auth session and scopes records by `userId`.
- The proxy validates the session for dashboard routes before rendering; queries and actions still revalidate and scope by `userId`.
- Expired sessions render a safe fallback instead of throwing a redirect inside a Suspense boundary.
- Custom templates are user-owned and cannot be system presets.
- Deleting a template referenced by history is blocked by `onDelete: Restrict` and surfaced as a friendly error.
- CSV exports escape quotes/newlines and prefix formula-like cells to reduce spreadsheet injection.
- Raw user input is delimited in the prompt and treated as untrusted data.

## Deployment

1. Create a Neon project/database and copy the pooled and direct connection strings.
2. Import the repository into Vercel.
3. Add `DATABASE_URL`, `DIRECT_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GEMINI_API_KEY`, and `GEMINI_MODEL`.
4. Run `npm run db:push` and `npm run db:seed` against the production database.
5. Deploy. `postinstall` regenerates the Prisma client during the Vercel build.

## Scope notes

- The core auth-only product is implemented. A public guest playground and API-key-based external webhooks are intentionally not enabled yet; the extraction API currently requires a normal session.
- PDF upload is not enabled; the current input is pasted text.
- Email verification and password reset require an email provider and are disabled by default.

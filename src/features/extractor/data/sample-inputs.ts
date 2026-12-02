export const sampleInputs = [
  {
    id: "invoice",
    schemaSlug: "invoice-parser",
    label: "Invoice",
    description: "A messy vendor invoice with line items and tax.",
    content: `INVOICE — Northstar Component Supply
1420 Industrial Way, Unit 7, Austin TX 78744

Bill To: Acme Robotics LLC
PO #: AR-2291
Invoice No: NS-88421
Issued: 03/14/2026
Due: net 30 (April 13, 2026)

Items:
- M3 hex standoffs, 250 pcs @ $0.42 = $105.00
- 6mm aluminum plate, qty 12 @ 38.50 each — 462.00
- Custom bracket (rev C), 40 @ 7.25 = 290.00
- Freight: 48.00

Subtotal 905.00
Sales tax 8.25% = 74.66
Grand total: $979.66

Payment by ACH. Late payments accrue 1.5% monthly. Questions: billing@northstar.example.`,
  },
  {
    id: "meeting",
    schemaSlug: "meeting-action-tracker",
    label: "Meeting notes",
    description: "Rough product sync notes with decisions and blockers.",
    content: `Product sync — Tue Mar 3, 2026, 10:00–10:45
Present: Maya (PM), Dev (eng lead), Priya (design), Tom (sales), Alex (QA)
Absent: Jordan

Notes:
Maya opened with the beta feedback. Tom said two pilot customers love the CSV export but both asked for webhook delivery; enterprise security review is still pending. Priya showed the new empty-state flow, team agreed to ship it this sprint. Dev raised that the Gemini rate limit is causing retries in staging; he will add a queue and exponential backoff. Alex asked for a deterministic fixture set so QA can test the repair loop. We decided to keep the single-repair limit for now and revisit after cost data. Blocker: legal has not approved the new data-retention wording, so the privacy page is blocked. Maya will follow up with legal by Thursday. Next demo is March 17.`,
  },
  {
    id: "tech-spec",
    schemaSlug: "tech-spec-analyzer",
    label: "Tech spec",
    description: "A draft architecture spec with requirements and risks.",
    content: `SPEC: Atlas Inventory Sync (draft v0.4)
Owner: Platform team

Overview
Atlas will synchronize inventory counts from three warehouse systems into a single Postgres read model. A scheduled worker pulls deltas every 60 seconds, normalizes SKUs, and writes to the read model. The admin UI reads only from Postgres; source systems remain authoritative. Initial rollout is one region, then EU.

Functional requirements
- Pull deltas using each vendor's REST API with cursor pagination.
- Normalize SKU aliases using a versioned mapping table.
- Expose GET /api/v1/inventory/:sku and POST /api/v1/inventory/reconcile.
- Emit an audit event for every reconciliation.
- Allow an operator to replay a failed sync window.

Non-functional
- p95 read latency under 150ms.
- Sync lag under 5 minutes.
- At-least-once delivery; idempotent writes.
- Secrets in the managed vault; no credentials in env files.
- 99.9% monthly availability for the read API.

Stack
Next.js admin, TypeScript worker, Postgres 17, Redis for locks, OpenTelemetry.

Risks
Vendor rate limits are unknown. The SKU mapping is currently maintained by hand and has no owner. EU data residency may require a separate database cluster.`,
  },
] as const;

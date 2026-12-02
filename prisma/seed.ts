import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DIRECT_URL or DATABASE_URL must be set to seed the database.");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const nullableString = {
  anyOf: [{ type: "string" }, { type: "null" }],
};

const nullableNumber = {
  anyOf: [{ type: "number" }, { type: "null" }],
};

const stringArray = {
  type: "array",
  items: { type: "string" },
};

const recommendationSchema = {
  type: "object",
  properties: {
    priority: {
      type: "string",
      enum: ["HIGH", "MEDIUM", "LOW"],
    },
    action: { type: "string" },
    rationale: { type: "string" },
    suggestedOwner: nullableString,
  },
  required: ["priority", "action", "rationale", "suggestedOwner"],
  additionalProperties: false,
};

const recommendationEnvelope = {
  recommendations: {
    type: "array",
    items: recommendationSchema,
  },
  confidenceScore: {
    type: "number",
    minimum: 0,
    maximum: 1,
  },
};

const invoiceSchema = {
  type: "object",
  properties: {
    vendorName: nullableString,
    invoiceNumber: nullableString,
    issueDate: nullableString,
    dueDate: nullableString,
    currency: nullableString,
    lineItems: {
      type: "array",
      items: {
        type: "object",
        properties: {
          description: { type: "string" },
          quantity: nullableNumber,
          unitPrice: nullableNumber,
          total: nullableNumber,
        },
        required: ["description", "quantity", "unitPrice", "total"],
        additionalProperties: false,
      },
    },
    taxAmount: nullableNumber,
    grandTotal: nullableNumber,
    paymentTerms: nullableString,
    ...recommendationEnvelope,
  },
  required: [
    "vendorName",
    "invoiceNumber",
    "issueDate",
    "dueDate",
    "currency",
    "lineItems",
    "taxAmount",
    "grandTotal",
    "paymentTerms",
    "recommendations",
    "confidenceScore",
  ],
  additionalProperties: false,
};

const meetingSchema = {
  type: "object",
  properties: {
    meetingTitle: nullableString,
    date: nullableString,
    attendees: stringArray,
    keyDecisions: stringArray,
    discussionTopics: stringArray,
    blockers: stringArray,
    ...recommendationEnvelope,
  },
  required: [
    "meetingTitle",
    "date",
    "attendees",
    "keyDecisions",
    "discussionTopics",
    "blockers",
    "recommendations",
    "confidenceScore",
  ],
  additionalProperties: false,
};

const techSpecSchema = {
  type: "object",
  properties: {
    systemName: nullableString,
    architectureOverview: nullableString,
    functionalRequirements: stringArray,
    nonFunctionalRequirements: stringArray,
    techStack: stringArray,
    apiEndpoints: stringArray,
    risks: stringArray,
    ...recommendationEnvelope,
  },
  required: [
    "systemName",
    "architectureOverview",
    "functionalRequirements",
    "nonFunctionalRequirements",
    "techStack",
    "apiEndpoints",
    "risks",
    "recommendations",
    "confidenceScore",
  ],
  additionalProperties: false,
};

const systemSchemas = [
  {
    name: "Invoice Parser",
    slug: "invoice-parser",
    category: "INVOICE",
    description:
      "Extracts vendor details, invoice metadata, line items, tax, totals, and payment terms from messy invoices.",
    jsonSchema: invoiceSchema,
  },
  {
    name: "Meeting Action Tracker",
    slug: "meeting-action-tracker",
    category: "MEETING_NOTES",
    description:
      "Turns meeting transcripts and notes into attendees, decisions, discussion topics, blockers, and prioritized follow-ups.",
    jsonSchema: meetingSchema,
  },
  {
    name: "Tech Spec Analyzer",
    slug: "tech-spec-analyzer",
    category: "TECH_SPEC",
    description:
      "Extracts architecture context, requirements, technology choices, API endpoints, risks, and next actions from technical specifications.",
    jsonSchema: techSpecSchema,
  },
];

async function main() {
  for (const preset of systemSchemas) {
    await prisma.extractionSchema.upsert({
      where: { slug: preset.slug },
      update: {
        name: preset.name,
        category: preset.category,
        description: preset.description,
        jsonSchema: preset.jsonSchema,
        isSystem: true,
        userId: null,
      },
      create: {
        ...preset,
        isSystem: true,
        userId: null,
      },
    });

    console.log(`Seeded system schema: ${preset.slug}`);
  }
}

main()
  .catch((error) => {
    console.error("Database seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

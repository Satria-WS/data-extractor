import { z } from "zod";
import { recommendationEnvelopeSchema } from "./recommendation-schema";

export const invoiceLineItemSchema = z.object({
  description: z.string(),
  quantity: z.number().nullable(),
  unitPrice: z.number().nullable(),
  total: z.number().nullable(),
});

export const invoiceExtractionSchema = z
  .object({
    vendorName: z.string().nullable(),
    invoiceNumber: z.string().nullable(),
    issueDate: z.string().nullable(),
    dueDate: z.string().nullable(),
    currency: z.string().nullable(),
    lineItems: z.array(invoiceLineItemSchema),
    taxAmount: z.number().nullable(),
    grandTotal: z.number().nullable(),
    paymentTerms: z.string().nullable(),
  })
  .extend(recommendationEnvelopeSchema.shape);

export type InvoiceExtraction = z.infer<typeof invoiceExtractionSchema>;
export type InvoiceLineItem = z.infer<typeof invoiceLineItemSchema>;

import z from "zod";

export const InvoiceSchema = z.object({
  id: z.number(),
  user_id: z.string(),
  title: z.string(),
  description: z.string().nullable(),
  amount: z.number(),
  currency: z.string().default('USD'),
  invoice_date: z.string(),
  vendor_name: z.string().nullable(),
  category: z.string().nullable(),
  payment_method: z.string().nullable(),
  file_key: z.string().nullable(),
  file_name: z.string().nullable(),
  file_type: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string()
});

export const CreateInvoiceSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  amount: z.number().positive(),
  currency: z.string().default('USD'),
  invoice_date: z.string(),
  vendor_name: z.string().optional(),
  category: z.string().optional(),
  payment_method: z.string().optional()
});

export const CreditCardSchema = z.object({
  id: z.number(),
  user_id: z.string(),
  card_name: z.string(),
  card_number_last_four: z.string(),
  card_type: z.string(),
  expiry_month: z.number(),
  expiry_year: z.number(),
  is_primary: z.boolean(),
  created_at: z.string(),
  updated_at: z.string()
});

export const CreateCreditCardSchema = z.object({
  card_name: z.string().min(1),
  card_number: z.string().regex(/^\d{16}$/),
  card_type: z.enum(['visa', 'mastercard', 'amex', 'discover']),
  expiry_month: z.number().min(1).max(12),
  expiry_year: z.number().min(new Date().getFullYear()),
  is_primary: z.boolean().default(false)
});

export type Invoice = z.infer<typeof InvoiceSchema>;
export type CreateInvoice = z.infer<typeof CreateInvoiceSchema>;
export type CreditCard = z.infer<typeof CreditCardSchema>;
export type CreateCreditCard = z.infer<typeof CreateCreditCardSchema>;

import { z } from "zod";

export const adminListQuerySchema = z.object({
  q: z.string().trim().max(120).optional().default(""),
  status: z.string().trim().max(40).optional().default("all"),
  page: z.coerce.number().int().min(1).max(10000).optional().default(1),
  pageSize: z.coerce.number().int().min(10).max(100).optional().default(25),
});

export const adminOrderStatusSchema = z.object({
  status: z.enum([
    "pending",
    "confirmed",
    "pickup_scheduled",
    "picked_up",
    "processing",
    "ready_for_delivery",
    "out_for_delivery",
    "delivered",
    "cancelled",
  ]),
  note: z.string().trim().max(600).optional().default(""),
});

export const adminRateUpdateSchema = z.object({
  price: z.coerce.number().finite().min(0).max(1000000),
  unit: z.string().trim().min(1).max(32),
  activeFrom: z.string().datetime({ offset: true }).optional(),
});

export const customerPaymentMethodSchema = z.enum(["cod", "online", "upi"]);

export const customerOrderPaymentSchema = z.object({
  paymentMethod: customerPaymentMethodSchema,
});

export const announcementSchema = z.object({
  title: z.string().trim().min(1).max(140),
  body: z.string().trim().min(1).max(2000),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  audience: z.enum(["internal", "customers"]).default("internal"),
  publishAt: z.string().datetime({ offset: true }).nullable().optional(),
});

export const supportTicketSchema = z.object({
  subject: z.string().trim().min(1).max(160),
  detail: z.string().trim().min(1).max(2000),
  priority: z.enum(["low", "normal", "high", "urgent"]).default("normal"),
});

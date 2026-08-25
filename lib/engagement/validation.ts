import { z } from "zod";

export const notificationReadSchema = z.object({ id: z.string().uuid() });

export const reviewSubmissionSchema = z.object({
  orderId: z.string().uuid(),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().min(3).max(100),
  body: z.string().trim().min(10).max(1000),
});

export const reviewModerationSchema = z.object({
  status: z.enum(["approved", "rejected"]),
  moderationNote: z.string().trim().max(600).optional().default(""),
});

export const resolveOperationalAlertSchema = z.object({ id: z.string().uuid() });

export const commercialRateSchema = z.object({
  price: z.coerce.number().finite().min(0).max(100000),
  unit: z.string().trim().min(1).max(32),
});

export const futureSlotSchema = z.object({
  serviceAreaId: z.string().uuid(),
  kind: z.enum(["pickup", "delivery"]),
  startsAt: z.string().datetime({ offset: true }),
  endsAt: z.string().datetime({ offset: true }),
  capacity: z.coerce.number().int().min(1).max(100),
});

export const slotAvailabilitySchema = z.object({ active: z.boolean() });

export const adminOrderStatusSchema = z.object({
  nextStatus: z.enum(["confirmed", "pickup_scheduled", "picked_up", "processing", "ready_for_delivery", "out_for_delivery", "delivered", "cancelled"]),
  note: z.string().trim().max(600).optional().default(""),
});

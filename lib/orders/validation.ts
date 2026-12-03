import { z } from "zod";

export const bookingItemSchema = z.object({ serviceId: z.string().uuid(), quantity: z.coerce.number().positive().max(1000) });

const bookingInputBaseSchema = z.object({
  addressId: z.string().uuid(),
  pickupSlotId: z.string().uuid(),
  deliverySlotId: z.string().uuid(),
  items: z.array(bookingItemSchema).min(1).max(24),
  specialInstructions: z.string().trim().max(600).optional().default(""),
});

const distinctBookingSlots = {
  message: "Choose separate pickup and delivery windows.",
  path: ["deliverySlotId"] as const,
};

export const bookingInputSchema = bookingInputBaseSchema.refine(
  (value) => value.pickupSlotId !== value.deliverySlotId,
  distinctBookingSlots,
);

export const quoteInputSchema = bookingInputBaseSchema
  .pick({ addressId: true, pickupSlotId: true, deliverySlotId: true, items: true })
  .refine((value) => value.pickupSlotId !== value.deliverySlotId, distinctBookingSlots);

export const orderReferenceSchema = z.string().regex(/^DE-\d{6}-[A-Z0-9]{7}$/);

export type BookingInput = z.infer<typeof bookingInputSchema>;

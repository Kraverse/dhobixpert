import { z } from "zod";

export const profileInputSchema = z.object({
  fullName: z.string().trim().min(1).max(100),
  phone: z.string().trim().regex(/^[+0-9()\-\s]{7,24}$/, "Enter a valid phone number.").optional().or(z.literal("")),
});

export const addressInputSchema = z.object({
  label: z.string().trim().min(1).max(40),
  fullName: z.string().trim().min(1).max(100),
  phone: z.string().trim().regex(/^[+0-9()\-\s]{7,24}$/, "Enter a valid phone number."),
  addressLine: z.string().trim().min(5).max(180),
  apartment: z.string().trim().max(100).optional().or(z.literal("")),
  landmark: z.string().trim().max(100).optional().or(z.literal("")),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  postalCode: z.string().trim().regex(/^[A-Za-z0-9 -]{3,16}$/, "Enter a valid postal code."),
  isDefault: z.boolean().default(false),
});

export type ProfileInput = z.infer<typeof profileInputSchema>;
export type AddressInput = z.infer<typeof addressInputSchema>;

import { z } from "zod/v4";

export const Tradeline = z.object({
  id: z.string(),
  bank: z.string(),
  creditLimit: z.number(),
  accountAgeYears: z.number(),
  utilizationPercent: z.number().nullable(),
  reportsTo: z.string(),
  purchaseBy: z.string(),
  price: z.number(),
  spotsAvailable: z.number(),
  note: z.string().nullable(),
});

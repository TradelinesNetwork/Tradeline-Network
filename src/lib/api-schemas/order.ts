import { z } from "zod/v4";

// One person to be added to a card as an authorized user. One is needed for every spot bought.
export const AuthorizedUser = z.object({
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  dateOfBirth: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/),
  ssnLast4: z.string().trim().regex(/^\d{4}$/),
  address: z.string().trim().min(1).max(200),
  city: z.string().trim().min(1).max(80),
  state: z.string().trim().min(1).max(40),
  zip: z.string().trim().min(3).max(20),
  phone: z.string().trim().min(3).max(30).optional(),
  email: z.string().trim().email().max(120).optional(),
});

export const CreateOrderInput = z.object({
  items: z
    .array(z.object({ tradelineId: z.string().min(1).max(120), authorizedUsers: z.array(AuthorizedUser).min(1).max(10) }))
    .min(1)
    .max(20),
  crypto: z.string().min(1).max(10),
  network: z.string().min(1).max(20),
  txHash: z.string().trim().min(1).max(200),
});

export const CreatedOrder = z.object({
  orderId: z.string(),
  status: z.string(),
  createdAt: z.string(),
  total: z.number(),
});

export const Order = z.object({
  id: z.string(),
  createdAt: z.string(),
  total: z.number(),
  status: z.string(),
  statusReason: z.string().nullable(),
  paymentStatus: z.string(),
  paidWith: z.string(),
  items: z.array(z.object({ tradelineId: z.string(), name: z.string() })),
});

export const AppInfo = z.object({
  paymentOptions: z.array(z.object({ crypto: z.string(), network: z.string(), address: z.string() })),
  support: z.object({ whatsappUrl: z.string(), telegramUrl: z.string() }),
  privacyUrl: z.string(),
});

export const Account = z.object({
  fullName: z.string(),
  email: z.string(),
  phone: z.string().nullable(),
});

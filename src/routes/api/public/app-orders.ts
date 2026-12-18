import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { TRADELINES } from "@/data/tradelines";
import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { CreateOrderInput, CreatedOrder, Order } from "@/lib/api-schemas/order";
import { buildOrderItems, PhoneOrderError } from "@/lib/phone-order";
import { authorizedUserListings } from "@/lib/tradeline-listings";

export const Route = createFileRoute("/api/public/app-orders")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listOrders",
        output: z.object({ orders: z.array(Order) }),
        handler: async ({ supabase, userId }) => {
          const { data, error } = await supabase
            .from("orders")
            .select(
              "id, total, crypto, network, status, status_reason, payment_status, created_at, order_items(tradeline_id, tradeline_snapshot)",
            )
            .eq("user_id", userId)
            .order("created_at", { ascending: false })
            .order("id", { ascending: true })
            .limit(50);
          if (error) throw error;
          return {
            orders: data.map((o) => ({
              id: o.id,
              createdAt: o.created_at,
              total: Number(o.total),
              status: o.status,
              statusReason: o.status_reason,
              paymentStatus: o.payment_status,
              paidWith: o.crypto === "CARD" ? "Card" : `${o.crypto} on ${o.network}`,
              items: (o.order_items ?? []).map((i) => {
                const snap = i.tradeline_snapshot as { name?: unknown } | null;
                return { tradelineId: i.tradeline_id, name: typeof snap?.name === "string" ? snap.name : i.tradeline_id };
              }),
            })),
          };
        },
      }),
      apiPost({
        name: "createOrder",
        input: CreateOrderInput,
        output: CreatedOrder,
        handler: async ({ input, userId, request }) => {
          let built;
          try {
            built = buildOrderItems(input.items, authorizedUserListings(TRADELINES));
          } catch (e) {
            if (e instanceof PhoneOrderError) throw apiError(400, e.message);
            throw e;
          }
          const token = (request.headers.get("authorization") ?? "").slice(7).trim();
          const { bodySchema, placeOrder } = await import("@/lib/order-placement.server");
          const body = bodySchema.parse({
            ...built,
            paymentMethod: "crypto",
            crypto: input.crypto,
            network: input.network,
            txHash: input.txHash,
          });
          const res = await placeOrder({ userId, token }, body, request);
          const answer = (await res.json()) as { error?: string; orderId?: string; status?: string; createdAt?: string };
          if (!res.ok || !answer.orderId) {
            // Messages for a refused payment are written for the buyer; server faults stay generic.
            if (res.status >= 400 && res.status < 500 && answer.error) throw apiError(res.status, answer.error);
            throw apiError(503, "The order could not be recorded. Nothing was charged.");
          }
          return {
            orderId: String(answer.orderId),
            status: answer.status ?? "pending_verification",
            createdAt: answer.createdAt ?? new Date().toISOString(),
            total: built.total,
          };
        },
      }),
    ),
  },
});

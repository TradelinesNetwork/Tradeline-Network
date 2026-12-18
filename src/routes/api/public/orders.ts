import { createFileRoute } from "@tanstack/react-router";

import { bodySchema, json, placeOrder } from "@/lib/order-placement.server";

async function verifyBearer(
  request: Request,
): Promise<{ userId: string; token: string } | Response> {
  const authHeader = request.headers.get("authorization") ?? "";
  if (!authHeader.toLowerCase().startsWith("bearer ")) {
    return json({ error: "Missing bearer token" }, 401);
  }
  const token = authHeader.slice(7).trim();
  if (!token) return json({ error: "Missing bearer token" }, 401);

  const { publicClient } = await import("@/lib/order-client.server");
  const { data, error } = await publicClient().auth.getUser(token);
  if (error || !data?.user) return json({ error: "Invalid or expired session" }, 401);
  return { userId: data.user.id, token };
}

export const Route = createFileRoute("/api/public/orders")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
        const auth = await verifyBearer(request);
        if (auth instanceof Response) return auth;

        let raw: unknown;
        try {
          raw = await request.json();
        } catch {
          return json({ error: "Invalid JSON body" }, 400);
        }

        const parsed = bodySchema.safeParse(raw);
        if (!parsed.success) {
          return json({ error: "Invalid order payload", details: parsed.error.flatten() }, 400);
        }
        const body = parsed.data;

        return await placeOrder(auth, body, request);

        } catch (e: any) {
          console.error("[orders] unexpected failure", e);
          return json(
            {
              error:
                `We could not record your order just now (${e?.message ?? "unexpected server error"}). Nothing was charged — please try again, and contact support if it keeps happening.`,
            },
            500,
          );
        }
      },

      GET: async ({ request }) => {
        const auth = await verifyBearer(request);
        if (auth instanceof Response) return auth;

        const { getOrderClient } = await import("@/lib/order-client.server");
        const supabaseAdmin = await getOrderClient(auth.token);
        const { data, error } = await supabaseAdmin
          .from("orders")
          .select(
            "id, subtotal, fees, total, crypto, network, tx_hash, status, status_reason, payment_status, customer_name, customer_email, tradeline_company, tradeline_number, credit_limit, account_age_years, bureau_reporting, au_quantity, price_per_spot, created_at, order_items(tradeline_id, tradeline_snapshot)",
          )
          .eq("user_id", auth.userId)
          .order("created_at", { ascending: false })
          .limit(50);

        if (error) {
          console.error("[orders] list failed", error);
          return json({ error: "Could not load orders" }, 500);
        }
        return json({ orders: data ?? [] });
      },
    },
  },
});

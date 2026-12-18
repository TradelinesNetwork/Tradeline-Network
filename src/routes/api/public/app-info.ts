import { createFileRoute } from "@tanstack/react-router";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { AppInfo } from "@/lib/api-schemas/order";

export const Route = createFileRoute("/api/public/app-info")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getAppInfo",
        // The same deposit addresses and support contacts the website shows to everyone.
        public: true,
        output: AppInfo,
        handler: async ({ request }) => {
          const { MERCHANT_ADDRESSES } = await import("@/lib/order-placement.server");
          const site = (process.env.LOVABLE_SITE_URL || new URL(request.url).origin).replace(/\/$/, "");
          return {
            paymentOptions: Object.entries(MERCHANT_ADDRESSES).flatMap(([crypto, networks]) =>
              Object.entries(networks).map(([network, address]) => ({ crypto, network, address })),
            ),
            support: { whatsappUrl: "https://wa.me/12625837916", telegramUrl: "https://t.me/TradeIQ_Plug1" },
            privacyUrl: `${site}/legal.html`,
          };
        },
      }),
    ),
  },
});

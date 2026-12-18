import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { TRADELINES } from "@/data/tradelines";
import { apiGet, apiHandlers } from "@/lib/api-route";
import { Tradeline } from "@/lib/api-schemas/tradeline";
import { authorizedUserListings } from "@/lib/tradeline-listings";

export const Route = createFileRoute("/api/public/tradelines")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listTradelines",
        // Public catalogue: the same listings anyone sees on the website marketplace.
        public: true,
        output: z.object({ tradelines: z.array(Tradeline) }),
        handler: async () => ({ tradelines: authorizedUserListings(TRADELINES) }),
      }),
    ),
  },
});

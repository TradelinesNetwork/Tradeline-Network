import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { Account } from "@/lib/api-schemas/order";

export const Route = createFileRoute("/api/public/app-account")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getAccount",
        output: Account,
        handler: async ({ supabase, userId }) => {
          const { data, error } = await supabase
            .from("profiles")
            .select("full_name, email, phone")
            .eq("user_id", userId)
            .maybeSingle();
          if (error) throw error;
          return { fullName: data?.full_name ?? "", email: data?.email ?? "", phone: data?.phone ?? null };
        },
      }),
      // Sends the one-time welcome email after a sign-up in the app, as the website does.
      apiPost({
        name: "sendWelcomeEmail",
        output: z.object({ sent: z.boolean() }),
        handler: async ({ supabase, userId, request }) => {
          const { data: profile } = await supabase
            .from("profiles")
            .select("full_name, email, welcome_email_sent_at")
            .eq("user_id", userId)
            .maybeSingle();
          if (!profile?.email || profile.welcome_email_sent_at) return { sent: false };
          const { sendEmail, welcomeEmail, siteUrlFrom } = await import("@/lib/email.server");
          const tpl = welcomeEmail({
            name: profile.full_name || profile.email.split("@")[0] || "there",
            siteUrl: process.env.LOVABLE_SITE_URL || siteUrlFrom(request),
          });
          const sent = await sendEmail({ to: profile.email, ...tpl });
          if (!sent.sent) return { sent: false };
          await supabase.from("profiles").update({ welcome_email_sent_at: new Date().toISOString() }).eq("user_id", userId);
          return { sent: true };
        },
      }),
      // Permanently removes the signed-in person's own account, with its profile and orders.
      apiDelete({
        name: "deleteAccount",
        output: z.object({ deleted: z.boolean() }),
        handler: async ({ userId }) => {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);
          if (error) throw apiError(503, "The account could not be deleted right now.");
          return { deleted: true };
        },
      }),
    ),
  },
});

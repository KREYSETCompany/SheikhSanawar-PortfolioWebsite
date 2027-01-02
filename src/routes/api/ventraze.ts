import { createFileRoute } from "@tanstack/react-router";
import { authenticatedRequest, guestQuota } from "@/lib/guest-quota.server";
import { handleVentrazeChat } from "@/lib/ventraze.server";

export const Route = createFileRoute("/api/ventraze")({
  server: { handlers: {
    GET: async ({ request }) => {
      try {
        const authenticated = await authenticatedRequest(request);
        return Response.json({ authenticated, imageAvailable: false, message: authenticated ? null : await guestQuota('message') }, { headers: { 'cache-control': 'private, no-store' } });
      } catch { return Response.json({ error: 'Usage is temporarily unavailable.' }, { status: 503 }); }
    },
    POST: ({ request }) => handleVentrazeChat(request) } },
});

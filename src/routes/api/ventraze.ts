import { createFileRoute } from "@tanstack/react-router";
import { handleVentrazeChat } from "@/lib/ventraze.server";

export const Route = createFileRoute("/api/ventraze")({
  server: { handlers: { POST: ({ request }) => handleVentrazeChat(request) } },
});

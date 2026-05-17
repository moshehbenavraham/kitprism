import { createFileRoute, Navigate } from "@tanstack/react-router";
import { buildHead } from "@/lib/seo";

export const Route = createFileRoute("/app/")({
  component: AppIndex,
  // The /app/ index immediately redirects to /app/dashboard but is briefly
  // resolvable as its own URL — emit noindex so crawlers that hit it don't
  // inherit the root's index,follow.
  head: () => buildHead({ title: "App", path: "/app", noindex: true }),
});

function AppIndex() {
  return <Navigate to="/app/dashboard" />;
}

import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { NotFound } from "@/components/NotFound";

export const getRouter = () => {
  const router = createRouter({
    routeTree,
    context: {},
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
    // Register a dedicated NotFound component so unmatched URLs no longer
    // inherit the root route's index,follow meta. The component imperatively
    // injects a robots noindex tag on mount (TanStack's default catch-all
    // can't use head()).
    defaultNotFoundComponent: NotFound,
  });

  return router;
};

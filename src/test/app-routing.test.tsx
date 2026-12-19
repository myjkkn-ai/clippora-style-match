import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it.each([
    "/", "/shop", "/clips", "/clips/c1", "/categories", "/category/scrunchies",
    "/category/headbands", "/category/bows", "/product/s1", "/search",
    "/wishlist", "/cart", "/checkout", "/orders", "/scanner", "/account", "/profile",
    "/auth", "/auth/callback", "/reset-password", "/settings", "/bills", "/admin", "/admin-login",
  ])("matches a real page for %s", (path) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const matches = router.matchRoutes(path);
    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
});

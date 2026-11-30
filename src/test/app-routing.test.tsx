import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
function leafRoute(path: string) {
  const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
  return router.matchRoutes(path).at(-1)?.routeId;
}

describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    expect(leafRoute("/")).not.toBe(rootRouteId);
  });

  it("serves the moved contact form at /contact", () => {
    expect(leafRoute("/contact")).toBe("/contact");
  });

  it("serves the cart at /cart", () => {
    expect(leafRoute("/cart")).toBe("/cart");
  });

  it("does not register the retired pages", () => {
    expect(leafRoute("/gallery")).toBe(rootRouteId);
    expect(leafRoute("/story")).toBe(rootRouteId);
  });
});

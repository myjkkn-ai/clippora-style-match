import { createFileRoute } from "@tanstack/react-router";
import { Catalog } from "@/components/catalog";

export const Route = createFileRoute("/shop")({
  head: () => ({ meta: [
    { title: "Shop All Accessories — Clippora" },
    { name: "description", content: "Browse all Clippora clips, scrunchies, headbands and bows with fixed prices." },
    { property: "og:title", content: "Shop All Accessories — Clippora" },
    { property: "og:description", content: "Explore the complete Clippora hair accessory collection." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: () => <Catalog title="Shop All" />,
});

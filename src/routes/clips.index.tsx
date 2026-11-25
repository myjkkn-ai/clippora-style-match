import { createFileRoute } from "@tanstack/react-router";
import { Catalog } from "@/components/catalog";

export const Route = createFileRoute("/clips/")({
  head: () => ({ meta: [
    { title: "Hair Clips from ₹15 — Clippora" },
    { name: "description", content: "Shop Crochet Clips for ₹50, Bow Claw Clips for ₹60 and Flower Clips for ₹15." },
    { property: "og:title", content: "Hair Clips — Clippora" },
    { property: "og:description", content: "Crochet, bow claw and flower clips with your own product photos." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: () => <Catalog category="clips" />,
});

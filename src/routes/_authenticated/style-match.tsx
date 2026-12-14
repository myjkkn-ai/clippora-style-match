import { createFileRoute } from "@tanstack/react-router";
import { AiStyleStudio } from "@/components/ai-style-studio";
import { ShopShell } from "@/components/shop-shell";

export const Route = createFileRoute("/_authenticated/style-match")({
  head: () => ({ meta: [{ title: "AI Style Studio — Clippora" }, { name: "description", content: "Match outfits and find Clippora hair accessories with AI." }, { property: "og:title", content: "Clippora AI Style Studio" }, { property: "og:description", content: "AI-powered hair accessory matching and personalised picks." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: () => <ShopShell><AiStyleStudio /></ShopShell>,
});
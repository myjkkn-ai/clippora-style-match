import { createFileRoute } from "@tanstack/react-router";
import { ProductDetail } from "@/components/product-detail";

export const Route = createFileRoute("/clips/$id")({
  head: () => ({ meta: [
    { title: "Hair Clip Details — Clippora" },
    { name: "description", content: "View this Clippora hair clip, choose quantity and order with pay on delivery." },
    { property: "og:title", content: "Hair Clip Details — Clippora" },
    { property: "og:description", content: "Hair clip photos, fixed price and purchase options." },
    { property: "og:type", content: "product" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ClipPage,
});
function ClipPage() { const { id } = Route.useParams(); return <ProductDetail id={id} />; }

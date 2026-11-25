import { createFileRoute } from "@tanstack/react-router";
import { ProductDetail } from "@/components/product-detail";

export const Route = createFileRoute("/product/$id")({
  head: () => ({ meta: [
    { title: "Product Details — Clippora" },
    { name: "description", content: "View product photos, fixed price, quantity and pay-on-delivery options." },
    { property: "og:title", content: "Product Details — Clippora" },
    { property: "og:description", content: "Choose your favourite Clippora accessory and add it to your bag." },
    { property: "og:type", content: "product" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ProductPage,
});
function ProductPage() { const { id } = Route.useParams(); return <ProductDetail id={id} />; }

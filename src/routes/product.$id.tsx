import { createFileRoute } from "@tanstack/react-router";
import { ProductDetail } from "@/components/product-detail";
import { getProductReviews } from "@/lib/clippora.functions";

export const Route = createFileRoute("/product/$id")({
  loader: ({ params }) => getProductReviews({ data: { productId: params.id } }),
  head: () => ({ meta: [
    { title: "Product Details & Customer Reviews — Clippora" },
    { name: "description", content: "View product photos, fixed price, customer ratings, reviews and purchase options." },
    { property: "og:title", content: "Product Details — Clippora" },
    { property: "og:description", content: "Choose your favourite Clippora accessory and read customer reviews." },
    { property: "og:type", content: "product" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ProductPage,
});
function ProductPage() { const { id } = Route.useParams(); const reviews = Route.useLoaderData(); return <ProductDetail id={id} initialReviews={reviews} />; }

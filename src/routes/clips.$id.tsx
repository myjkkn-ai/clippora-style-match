import { createFileRoute } from "@tanstack/react-router";
import { ProductDetail } from "@/components/product-detail";
import { getProductReviews } from "@/lib/clippora.functions";

export const Route = createFileRoute("/clips/$id")({
  loader: ({ params }) => getProductReviews({ data: { productId: params.id } }),
  head: () => ({ meta: [
    { title: "Hair Clip Details & Reviews — Clippora" },
    { name: "description", content: "View this Clippora hair clip, customer reviews, quantity and purchase options." },
    { property: "og:title", content: "Hair Clip Details — Clippora" },
    { property: "og:description", content: "Hair clip photos, fixed price, reviews and purchase options." },
    { property: "og:type", content: "product" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ClipPage,
});
function ClipPage() { const { id } = Route.useParams(); const reviews = Route.useLoaderData(); return <ProductDetail id={id} initialReviews={reviews} />; }

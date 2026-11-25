import { createFileRoute, notFound } from "@tanstack/react-router";
import { Catalog } from "@/components/catalog";
import { categoryLabels, type Category } from "@/lib/clips-store";

export const Route = createFileRoute("/category/$category")({
  beforeLoad: ({ params }) => { if (!(params.category in categoryLabels)) throw notFound(); },
  head: () => ({ meta: [
    { title: "Shop by Category — Clippora" },
    { name: "description", content: "Browse dedicated Clippora scrunchie, headband and bow collections." },
    { property: "og:title", content: "Shop by Category — Clippora" },
    { property: "og:description", content: "Fixed-price scrunchies, headbands and bows with real product photos." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: CategoryPage,
});
function CategoryPage() {
  const { category } = Route.useParams();
  return <Catalog category={category as Category} />;
}

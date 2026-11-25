import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Store } from "lucide-react";
import { PageHeader, ShopShell } from "@/components/shop-shell";
import { categoryLabels, useProducts, type Category } from "@/lib/clips-store";

export const Route = createFileRoute("/categories")({
  head: () => ({ meta: [
    { title: "Hair Accessory Categories — Clippora" },
    { name: "description", content: "Choose Hair Clips, Scrunchies, Headbands or Bows at Clippora." },
    { property: "og:title", content: "Hair Accessory Categories — Clippora" },
    { property: "og:description", content: "Four boutique collections with real product photos and fixed prices." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: CategoriesPage,
});
function CategoriesPage() {
  const products = useProducts();
  const representative: Record<Category, string> = { clips: "c1", scrunchies: "s1", headbands: "h1", bows: "b1" };
  return <ShopShell>
    <PageHeader eyebrow="Find your favourite" title="Categories" action={<Link to="/shop" aria-label="Shop all" className="grid h-11 w-11 place-items-center rounded-full bg-card shadow-soft"><Store className="h-5 w-5" /></Link>} />
    <div className="grid grid-cols-1 gap-4 px-5 pt-6 sm:grid-cols-2 md:px-8">
      {(Object.keys(categoryLabels) as Category[]).map((category) => {
        const product = products.find((p) => p.id === representative[category]);
        const count = products.filter((p) => p.category === category).length;
        const body = <><div className="relative h-48 overflow-hidden rounded-2xl bg-muted">{product && <img src={product.img} alt={categoryLabels[category]} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />}<span className="absolute bottom-3 left-3 rounded-full bg-card px-3 py-1 text-[11px] font-bold text-primary">{count} products</span></div><div className="flex items-center justify-between px-2 py-4"><div><h2 className="font-display text-xl font-bold">{categoryLabels[category]}</h2><p className="mt-0.5 text-xs text-muted-foreground">{category === "clips" ? "₹15 · ₹50 · ₹60" : category === "scrunchies" ? "Every scrunchie ₹15" : category === "headbands" ? "Every headband ₹20" : "Every bow ₹20"}</p></div><span className="grid h-10 w-10 place-items-center rounded-full bg-secondary text-primary"><ArrowRight className="h-5 w-5" /></span></div></>;
        return category === "clips" ? <Link key={category} to="/clips" className="group rounded-3xl bg-card p-2 shadow-soft">{body}</Link> : <Link key={category} to="/category/$category" params={{ category }} className="group rounded-3xl bg-card p-2 shadow-soft">{body}</Link>;
      })}
    </div>
  </ShopShell>;
}
